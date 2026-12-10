import { diagnosticStatus } from '../api/diagnosticStatus';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { runPing, runDnsLookup, runTcpCheck } from '../api/client';
import Icon from '../components/Icon';

const TABS = [
  { id: 'ping', label: 'Ping Test', icon: 'swap_calls' },
  { id: 'dns', label: 'DNS Lookup', icon: 'dns' },
  { id: 'tcp', label: 'TCP Port Checker', icon: 'cable' },
];

export default function NetworkToolsPage() {
  const [params, setParams] = useSearchParams();
  const currentTab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'ping';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* ─── Notice Banner (Required disclaimer, no hyphens) ─── */}
      <div className="bg-surface-container-low p-4 rounded-lg flex items-center gap-3 shadow-sm border border-outline-variant/30">
        <span className="text-secondary shrink-0">
          <Icon name="info" size={20} />
        </span>
        <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
          Tests run from the NETHELP server, not your device.
        </p>
      </div>

      {/* ─── Tab Switcher Pill Bar ─── */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-surface-container-low p-1.5 rounded-lg w-fit shadow-sm border border-outline-variant/30">
        {TABS.map((t) => {
          const active = currentTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setParams({ tab: t.id })}
              className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all flex items-center gap-2 cursor-pointer ${
                active
                  ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                  : 'text-on-surface-variant hover:text-primary hover:bg-surface-container/60'
              }`}
            >
              <Icon name={t.icon} size={18} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ─── Active Tool Workspace ─── */}
      <ToolWorkspace key={currentTab} tab={currentTab} />
    </div>
  );
}

function ToolWorkspace({ tab }) {
  const [host, setHost] = useState('');
  const [port, setPort] = useState('443');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const lock = useRef(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (lock.current) return;
    if (!host.trim()) {
      setError('Please enter a valid destination address.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setError('');
    setResult(null);

    try {
      const data =
        tab === 'ping'
          ? await runPing(host.trim())
          : tab === 'dns'
          ? await runDnsLookup(host.trim())
          : await runTcpCheck(host.trim(), Number(port));
      setResult(data);
    } catch (err) {
      setError(err.message || 'Diagnostic check failed.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const isPing = tab === 'ping';
  const isDns = tab === 'dns';
  const isTcp = tab === 'tcp';

  return (
    <div className="space-y-6">
      {/* ─── Input Card ─── */}
      <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl shadow-sm border border-outline-variant/30">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-3 items-end max-w-2xl">
            <div className="flex-1 w-full">
              <label
                htmlFor="tool-host"
                className="font-mono text-xs uppercase tracking-wider text-on-surface-variant mb-1.5 block font-medium"
              >
                {isDns ? 'Domain Name' : 'Host or IP Address'}
              </label>
              <input
                id="tool-host"
                type="text"
                required
                maxLength={253}
                disabled={busy}
                value={host}
                onChange={(e) => setHost(e.target.value)}
                placeholder="example.com"
                className="w-full bg-surface-container-low border border-outline-variant/60 px-4 py-2.5 rounded-lg font-mono text-sm text-primary placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:bg-surface-container-lowest transition-colors shadow-inner"
              />
            </div>

            {isTcp && (
              <div className="w-full sm:w-32">
                <label
                  htmlFor="tool-port"
                  className="font-mono text-xs uppercase tracking-wider text-on-surface-variant mb-1.5 block font-medium"
                >
                  Port
                </label>
                <select
                  id="tool-port"
                  disabled={busy}
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/60 px-3 py-2.5 rounded-lg font-mono text-sm text-primary focus:outline-none focus:border-primary focus:bg-surface-container-lowest transition-colors shadow-inner"
                >
                  <option value="80">80 (HTTP)</option>
                  <option value="443">443 (HTTPS)</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-primary-container text-on-primary hover:bg-charcoal text-sm font-medium flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-50 min-w-[150px]"
            >
              {busy ? (
                <>
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-outline-variant border-t-white animate-spin" />
                  <span>Running test...</span>
                </>
              ) : (
                <span>
                  {isPing ? 'Run Ping Test' : isDns ? 'Look Up DNS' : 'Check Port'}
                </span>
              )}
            </button>
          </div>

          {error && (
            <p role="alert" className="text-xs text-error mt-1 flex items-center gap-1">
              <Icon name="error" size={16} />
              <span>{error}</span>
            </p>
          )}
        </form>
      </section>

      {/* ─── Results Card (Rendered only after test runs) ─── */}
      {result && (
        <section
          className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden flex flex-col"
          role="region"
          aria-label="Diagnostic Results"
        >
          {/* Header Banner */}
          <div className="px-6 sm:px-8 py-4 bg-surface-container-low flex items-center justify-between border-b border-outline-variant/30">
            <span className="font-mono text-xs uppercase tracking-wider text-on-surface-variant font-medium">
              {isPing ? 'Ping Results' : isDns ? 'DNS Results' : 'TCP Results'}
            </span>
            <div className="flex items-center gap-2 bg-secondary-container px-3 py-1 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span className="font-mono text-xs text-on-secondary-container font-medium">
                {diagnosticStatus(result.status)}
              </span>
            </div>
          </div>

          {/* Results Content */}
          <div className="p-6 sm:p-8 flex flex-col gap-6">
            {/* Ping Output */}
            {isPing && (
              <>
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-outline uppercase tracking-wider">
                    Destination
                  </span>
                  <span className="font-mono text-base text-primary font-medium">
                    {result.host || host} {result.address ? `(${result.address})` : ''}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                    <span className="font-mono text-xs text-on-surface-variant">Packets Sent</span>
                    <span className="font-mono text-lg text-primary font-semibold">
                      {result.packets_sent ?? 'Unavailable'}
                    </span>
                  </div>
                  <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                    <span className="font-mono text-xs text-on-surface-variant">Packets Received</span>
                    <span className="font-mono text-lg text-primary font-semibold">
                      {result.packets_received ?? 'Unavailable'}
                    </span>
                  </div>
                  <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                    <span className="font-mono text-xs text-on-surface-variant">Packet Loss</span>
                    <span className="font-mono text-lg text-secondary font-semibold">
                      {result.packet_loss_percent != null
                        ? `${result.packet_loss_percent}%`
                        : 'Unavailable'}
                    </span>
                  </div>
                  <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                    <span className="font-mono text-xs text-on-surface-variant">Average RTT</span>
                    <span className="font-mono text-lg text-primary font-semibold">
                      {result.rtt_avg_ms !== undefined && result.rtt_avg_ms !== null
                        ? `${result.rtt_avg_ms} ms`
                        : 'Unavailable'}
                    </span>
                  </div>
                </div>

                {(result.rtt_min_ms !== undefined || result.rtt_max_ms !== undefined) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low">
                      <span className="text-xs text-on-surface-variant">Minimum RTT</span>
                      <span className="font-mono text-sm text-primary font-medium">
                        {result.rtt_min_ms !== undefined && result.rtt_min_ms !== null
                          ? `${result.rtt_min_ms} ms`
                          : 'Unavailable'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3.5 rounded-lg bg-surface-container-low">
                      <span className="text-xs text-on-surface-variant">Maximum RTT</span>
                      <span className="font-mono text-sm text-primary font-medium">
                        {result.rtt_max_ms !== undefined && result.rtt_max_ms !== null
                          ? `${result.rtt_max_ms} ms`
                          : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* DNS Output */}
            {isDns && (
              <>
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-outline uppercase tracking-wider">
                    Queried Domain
                  </span>
                  <span className="font-mono text-base text-primary font-medium">
                    {result.domain || host}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1.5">
                    <span className="font-mono text-xs text-on-surface-variant font-medium">
                      Resolved IPv4 Addresses
                    </span>
                    <span className="font-mono text-sm text-primary select-all">
                      {Array.isArray(result.ipv4) && result.ipv4.length > 0
                        ? result.ipv4.join(', ')
                        : result.ipv4 || 'None'}
                    </span>
                  </div>

                  <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1.5">
                    <span className="font-mono text-xs text-on-surface-variant font-medium">
                      Resolved IPv6 Addresses
                    </span>
                    <span className="font-mono text-sm text-primary select-all">
                      {Array.isArray(result.ipv6) && result.ipv6.length > 0
                        ? result.ipv6.join(', ')
                        : result.ipv6 || 'None'}
                    </span>
                  </div>
                </div>
              </>
            )}

            {/* TCP Output */}
            {isTcp && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-xs text-outline uppercase tracking-wider">
                      Destination Host
                    </span>
                    <span className="font-mono text-base text-primary font-medium">
                      {result.host || host}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-xs text-outline uppercase tracking-wider">
                      Port Number
                    </span>
                    <span className="font-mono text-base text-primary font-medium">
                      {result.port || port}
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-1">
                  <span className="font-mono text-xs text-on-surface-variant font-medium">
                    Explanation
                  </span>
                  <p className="text-sm text-primary leading-relaxed">
                    {result.message ||
                      (result.status === 'connected'
                        ? `Port ${result.port || port} accepted the connection request.`
                        : result.status === 'refused'
                        ? `Connection to port ${result.port || port} was refused by the host.`
                        : result.status === 'timeout'
                        ? `Connection attempt to port ${result.port || port} timed out.`
                        : 'Unable to check port.')}
                  </p>
                </div>

              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
