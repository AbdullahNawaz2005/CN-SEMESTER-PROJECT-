"""Restricted server diagnostics. No hostname is passed to ping or connect."""
import ipaddress
import json
import os
import platform
import re
import socket
import subprocess
import sys
import threading
import time
from collections import deque
from typing import Literal
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

NOTICE = 'Tests run from the NETHELP server, not directly from your device.'
# The only hosts that can be tested. Stops people using our server to scan other networks.
ALLOWED = frozenset(os.getenv('DIAGNOSTIC_ALLOWLIST', 'example.com,cloudflare.com,1.1.1.1,8.8.8.8').lower().split(','))
# At most 4 tests at the same time. REQUESTS keeps the times of recent tests for the rate limit.
SLOTS = threading.BoundedSemaphore(4)
RATE_LOCK = threading.Lock()
REQUESTS = deque()

# Checks the host the user typed. It must look like a real hostname or IP address.
class Target(BaseModel):
    model_config = ConfigDict(extra='forbid')
    host: str = Field(min_length=1, max_length=253)

    @field_validator('host')
    @classmethod
    def valid_host(cls, value):
        value = value.lower()
        if '%' in value:
            raise ValueError('Address scope identifiers are not permitted')
        try:
            return str(ipaddress.ip_address(value))
        except ValueError:
            if not re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', value):
                raise ValueError('Enter a hostname or IP address')
            return value

# Same check for the TCP tool, plus the port: only 80 (HTTP) and 443 (HTTPS).
class TcpTarget(Target):
    port: int = Field(strict=True)

    @field_validator('port')
    @classmethod
    def valid_port(cls, value):
        if value not in (80, 443):
            raise ValueError('Only ports 80 and 443 are permitted')
        return value

# The reply for all three tools. Fields that a tool does not use stay empty.
class Result(BaseModel):
    host: str
    server_notice: str = NOTICE
    status: Literal['resolved', 'reachable', 'no_reply', 'connected', 'refused', 'timeout', 'error']
    message: str
    address: str | None = None
    port: int | None = None
    ipv4: list[str] = Field(default_factory=list)
    ipv6: list[str] = Field(default_factory=list)
    packets_sent: int | None = None
    packets_received: int | None = None
    packet_loss_percent: float | None = None
    rtt_min_ms: float | None = None
    rtt_avg_ms: float | None = None
    rtt_max_ms: float | None = None


# Blocks private and special addresses, such as 192.168.x.x or 127.0.0.1.
# Without this, our server could be used to reach machines inside a private network.
def public_address(value):
    ip = ipaddress.ip_address(value)
    # Reject translation and transition forms as well as nonpublic ranges.
    if (not ip.is_global or ip.is_multicast or ip.is_reserved or
        getattr(ip, 'ipv4_mapped', None) or getattr(ip, 'sixtofour', None) or
        getattr(ip, 'teredo', None) or
        (ip.version == 6 and ip in ipaddress.ip_network('64:ff9b::/96'))):
        raise HTTPException(403, 'Destination is not a permitted public address')
    return str(ip)


# DNS lookup: turns a name into its IP addresses.
def resolve(host):
    if host not in ALLOWED:
        raise HTTPException(403, 'Destination is not in the diagnostic allowlist')
    # Already an IP address? Then there is nothing to look up.
    try:
        return [public_address(str(ipaddress.ip_address(host))) ]
    except ValueError:
        pass
    # A separate, killable process bounds getaddrinfo even if the OS resolver hangs.
    code = 'import socket,json,sys; print(json.dumps(sorted({r[4][0] for r in socket.getaddrinfo(sys.argv[1],None,socket.AF_UNSPEC,socket.SOCK_STREAM)})))'
    # Give up after 3 seconds, so a slow DNS server cannot freeze the app.
    completed = subprocess.run([sys.executable, '-c', code, host], capture_output=True, text=True, timeout=3, check=False)
    if completed.returncode:
        raise OSError('Name resolution failed')
    addresses = json.loads(completed.stdout)
    if not addresses or not isinstance(addresses, list):
        raise OSError('No addresses returned')
    # Every address returned must be public, not just the first one.
    return [public_address(address) for address in addresses]


# Sends 4 ICMP echo requests using the system's own ping command.
# Tells us if the host replies, how many packets were lost and how long the replies took.
def ping(address):
    address = public_address(address)
    system = platform.system()
    # The options are different on Windows and Linux.
    if system == 'Windows':
        args = ['ping', '-n', '4', '-w', '1000', address]
    elif system == 'Linux':
        args = ['ping', '-n', '-c', '4', '-W', '1', address]
    else:
        return dict(status='error', message='Ping is unavailable on this server platform')
    # The arguments are a list, not one string, so nothing typed by a user can run as a command.
    proc = subprocess.run(args, capture_output=True, text=True, errors='replace', timeout=8, check=False, env={**os.environ, 'LC_ALL':'C'})
    output = proc.stdout
    # Windows can count destination unreachable messages as received packets.
    # Do not treat these as echo replies or produce misleading loss measurements.
    if re.search(r'unreachable|TTL expired|General failure', output, re.I):
        return dict(status='error', message='Ping reported a network error; echo measurements are unavailable')
    # Read sent, received and lost packets from the text. Windows format first, then Linux.
    counts = re.search(r'Sent = (\d+), Received = (\d+), Lost = \d+ \((\d+)% loss\)', output)
    if not counts:
        counts = re.search(r'(\d+) packets transmitted, (\d+)(?: packets)? received,.*?([\d.]+)% packet loss', output)
    if not counts:
        return dict(status='error', message='Ping output could not be interpreted on this server')
    sent, received, loss = int(counts[1]), int(counts[2]), float(counts[3])
    if not 0 <= received <= sent <= 4 or sent == 0 or not 0 <= loss <= 100:
        return dict(status='error', message='Ping output contained invalid measurements')
    # No reply does not prove the host is down, because many networks block ICMP.
    values = dict(status='reachable' if received else 'no_reply', message='Echo replies received' if received else 'No echo replies received; the destination may filter ICMP', packets_sent=sent, packets_received=received, packet_loss_percent=loss)
    # RTT is the time for a packet to go there and back. Read the min, average and max.
    unix = re.search(r'(?:rtt|round-trip).*?= ([\d.]+)/([\d.]+)/([\d.]+)/', output)
    windows = re.search(r'Minimum = (\d+)ms, Maximum = (\d+)ms, Average = (\d+)ms', output)
    if received and (unix or windows):
        a, b, c = map(float, (unix or windows).groups())
        minimum, average, maximum = (a,b,c) if unix else (a,c,b)
        if 0 <= minimum <= average <= maximum:
            values.update(rtt_min_ms=minimum,rtt_avg_ms=average,rtt_max_ms=maximum)
    return values


# Tries to open a TCP connection. If the three way handshake completes, the port is open.
def tcp(address, port):
    address = public_address(address)
    # IPv6 addresses contain a colon, IPv4 addresses do not.
    family = socket.AF_INET6 if ':' in address else socket.AF_INET
    try:
        with socket.socket(family, socket.SOCK_STREAM) as connection:
            connection.settimeout(3)
            connection.connect((address, port))
        return dict(status='connected', message='TCP connection established')
    # Refused: the host answered, but nothing is listening on that port.
    except ConnectionRefusedError:
        return dict(status='refused', message='The destination refused the TCP connection')
    # Timeout: no answer at all, often because a firewall drops the packets.
    except TimeoutError:
        return dict(status='timeout', message='The connection timed out; this does not prove the port is closed')
    except OSError:
        return dict(status='error', message='The server could not establish a TCP connection')


# All three tools run through here, so the limits always apply.
def execute(kind, body):
    # Global rolling limit cannot be bypassed with forged client or proxy headers.
    with RATE_LOCK:
        current = time.monotonic()
        # Forget tests older than 60 seconds, then allow at most 30 per minute.
        while REQUESTS and REQUESTS[0] <= current - 60:
            REQUESTS.popleft()
        if len(REQUESTS) >= 30:
            raise HTTPException(429, 'Diagnostic rate limit reached; try again in one minute')
        REQUESTS.append(current)
    # All 4 slots are busy, so ask the user to try again.
    if not SLOTS.acquire(blocking=False):
        raise HTTPException(503, 'All diagnostic slots are busy; try again shortly')
    try:
        addresses = resolve(body.host)
        if kind == 'dns':
            return Result(host=body.host,status='resolved',message='Name resolution completed',ipv4=[a for a in addresses if ':' not in a],ipv6=[a for a in addresses if ':' in a])
        address = public_address(addresses[0])
        # Pin the validated numeric address: neither operation resolves the host again.
        values = ping(address) if kind == 'ping' else tcp(address, body.port)
        return Result(host=body.host,address=address,port=body.port if kind=='tcp' else None,**values)
    except (subprocess.TimeoutExpired, TimeoutError):
        return Result(host=body.host,status='timeout',message='The server operation exceeded its time limit')
    except (OSError, ValueError, TypeError):
        return Result(host=body.host,status='error',message='The server could not complete the diagnostic operation')
    # Always free the slot, even if the test failed.
    finally:
        SLOTS.release()

router = APIRouter(prefix='/api/tools', tags=['Network diagnostics'])
@router.post('/ping', response_model=Result)
def ping_endpoint(body: Target):
    return execute('ping', body)
@router.post('/dns', response_model=Result)
def dns_endpoint(body: Target):
    return execute('dns', body)
@router.post('/tcp', response_model=Result)
def tcp_endpoint(body: TcpTarget):
    return execute('tcp', body)
