import json
import socket
import subprocess
from types import SimpleNamespace
from unittest.mock import MagicMock
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from app.main import app
from app import network_tools as n

@pytest.fixture(autouse=True)
def reset():
    n.REQUESTS.clear()
    yield
    n.REQUESTS.clear()

@pytest.mark.parametrize('address',['127.0.0.1','10.0.0.1','169.254.169.254','192.168.1.1','0.0.0.0','224.0.0.1','100.64.0.1','::1','fc00::1','fe80::1','::ffff:8.8.8.8','2002:0808:0808::1','64:ff9b::808:808'])
def test_private_addresses(address):
    with pytest.raises(HTTPException): n.public_address(address)

@pytest.mark.parametrize('host',['https://example.com','example.com;whoami','example.com/path','-x','localhost','example.com\n','a'*254])
def test_invalid_input(host):
    assert TestClient(app).post('/api/tools/ping',json={'host':host}).status_code==422

@pytest.mark.parametrize('port',[22,0,65536,'443',True])
def test_invalid_port(port):
    assert TestClient(app).post('/api/tools/tcp',json={'host':'example.com','port':port}).status_code==422

def test_allowlist_before_resolution(monkeypatch):
    run=MagicMock(); monkeypatch.setattr(n.subprocess,'run',run)
    assert TestClient(app).post('/api/tools/dns',json={'host':'evil.example'}).status_code==403
    run.assert_not_called()

def test_mixed_dns_blocked(monkeypatch):
    monkeypatch.setattr(n.subprocess,'run',lambda *a,**kw: SimpleNamespace(returncode=0,stdout='["8.8.8.8","127.0.0.1"]'))
    assert TestClient(app).post('/api/tools/tcp',json={'host':'example.com','port':443}).status_code==403

def test_dns_dual_stack(monkeypatch):
    run=MagicMock(return_value=SimpleNamespace(returncode=0,stdout='["8.8.8.8","2606:4700:4700::1111"]'))
    monkeypatch.setattr(n.subprocess,'run',run)
    r=TestClient(app).post('/api/tools/dns',json={'host':'example.com'}).json()
    assert r['status']=='resolved' and r['ipv4']==['8.8.8.8'] and len(r['ipv6'])==1
    assert run.call_args.kwargs['timeout']==3

@pytest.mark.parametrize('failure,status',[(subprocess.TimeoutExpired('dns',3),'timeout'),(OSError(),'error')])
def test_resolution_errors(monkeypatch,failure,status):
    monkeypatch.setattr(n.subprocess,'run',MagicMock(side_effect=failure))
    r=TestClient(app).post('/api/tools/dns',json={'host':'example.com'}).json()
    assert r['status']==status and r['packets_sent'] is None

@pytest.mark.parametrize('failure,status',[(None,'connected'),(ConnectionRefusedError(),'refused'),(TimeoutError(),'timeout'),(OSError(),'error')])
def test_tcp_pinned(monkeypatch,failure,status):
    sock=MagicMock(); sock.__enter__.return_value=sock
    sock.connect.side_effect=failure
    monkeypatch.setattr(n.socket,'socket',MagicMock(return_value=sock))
    monkeypatch.setattr(n,'resolve',lambda host:['8.8.8.8'])
    result=n.execute('tcp',n.TcpTarget(host='example.com',port=443))
    assert result.status==status
    sock.connect.assert_called_once_with(('8.8.8.8',443))
    sock.settimeout.assert_called_once_with(3)
    sock.__exit__.assert_called_once()

@pytest.mark.parametrize('system,output,received,avg',[
 ('Windows','Sent = 4, Received = 4, Lost = 0 (0% loss)\nMinimum = 10ms, Maximum = 30ms, Average = 20ms',4,20),
 ('Linux','4 packets transmitted, 2 received, 50% packet loss\nrtt min/avg/max/mdev = 10.1/20.2/30.3/1.0 ms',2,20.2),
 ('Linux','4 packets transmitted, 0 received, 100% packet loss',0,None)])
def test_ping_parser(monkeypatch,system,output,received,avg):
    monkeypatch.setattr(n.platform,'system',lambda:system)
    run=MagicMock(return_value=SimpleNamespace(stdout=output,returncode=0))
    monkeypatch.setattr(n.subprocess,'run',run)
    r=n.ping('8.8.8.8')
    assert r['packets_received']==received and r.get('rtt_avg_ms')==avg
    assert run.call_args.args[0][-1]=='8.8.8.8' and run.call_args.kwargs['timeout']==8

@pytest.mark.parametrize('output',['unrecognized localized output','Reply from 10.0.0.1: Destination host unreachable. Sent = 4, Received = 4, Lost = 0 (0% loss)'])
def test_ping_unknown_not_success(monkeypatch,output):
    monkeypatch.setattr(n.platform,'system',lambda:'Windows')
    monkeypatch.setattr(n.subprocess,'run',lambda *a,**kw:SimpleNamespace(stdout=output,returncode=0))
    r=n.ping('8.8.8.8')
    assert r['status']=='error' and 'packets_received' not in r

@pytest.mark.parametrize('failure,status',[(FileNotFoundError(),'error'),(subprocess.TimeoutExpired('ping',8),'timeout')])
def test_ping_unavailable(monkeypatch,failure,status):
    monkeypatch.setattr(n.subprocess,'run',MagicMock(side_effect=failure))
    r=TestClient(app).post('/api/tools/ping',json={'host':'8.8.8.8'}).json()
    assert r['status']==status and r['packets_sent'] is None

def test_rate_limit_and_recovery(monkeypatch):
    monkeypatch.setattr(n.time,'monotonic',lambda:100)
    client=TestClient(app)
    for _ in range(30): assert client.post('/api/tools/dns',json={'host':'8.8.8.8'}).status_code==200
    assert client.post('/api/tools/dns',json={'host':'8.8.8.8'},headers={'X-Forwarded-For':'1.2.3.4'}).status_code==429
    monkeypatch.setattr(n.time,'monotonic',lambda:161)
    assert client.post('/api/tools/dns',json={'host':'8.8.8.8'}).status_code==200

def test_concurrency_cap():
    for _ in range(4): n.SLOTS.acquire()
    try:
        assert TestClient(app).post('/api/tools/dns',json={'host':'8.8.8.8'}).status_code==503
    finally:
        for _ in range(4): n.SLOTS.release()
