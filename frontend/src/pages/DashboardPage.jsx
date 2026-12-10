import { Status, SessionList } from '../components/Sessions';
import { useSessions } from '../components/sessionData';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';

/**
 * NETHELP Dashboard
 * Follows approved Stitch design with master plan cleanup:
 * - Three stat cards: Total Sessions, Resolved, Unresolved (real count or zero)
 * - Three tool shortcuts: Ping Test, DNS Lookup, TCP Port Checker
 * - Recent Sessions with authentic table / empty state
 * - NO Knowledge Base section (excluded in master plan)
 * - NO "Start Troubleshooting" duplicate banner
 */
export default function DashboardPage() {
  const state = useSessions();
  const count = (status) => {
    if (state.loading || state.error) return '0';
    if (!state.rows || state.rows.length === 0) return '0';
    return status
      ? state.rows.filter((r) => r.resolution === status).length
      : state.rows.length;
  };

  return (
    <div className="flex flex-col w-full space-y-8 sm:space-y-10">
      {/* ─── Statistics Overview ─── */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            label="Total Sessions"
            value={count()}
            note={state.rows?.length ? "Recorded sessions" : "No sessions recorded yet"}
          />
          <StatCard
            label="Resolved"
            value={count('resolved')}
            note="Resolved connection issues"
          />
          <StatCard
            label="Unresolved"
            value={count('unresolved')}
            note="Unresolved connection issues"
          />
        </div>
      </section>

      {/* ─── Network Tools Shortcuts ─── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-surface-container-highest pb-2">
          <h2 className="text-xl font-medium text-on-surface tracking-tight">
            Network Tools
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ToolCard
            icon="network_ping"
            title="Ping Test"
            description="Check latency, host reachability, and packet response."
            linkLabel="Open Ping Tool"
            to="/app/tools?tab=ping"
          />
          <ToolCard
            icon="dns"
            title="DNS Lookup"
            description="Find the IP addresses for a domain."
            linkLabel="Open DNS Lookup"
            to="/app/tools?tab=dns"
          />
          <ToolCard
            icon="cable"
            title="TCP Port Checker"
            description="Check whether a TCP port accepts connections."
            linkLabel="Open Port Checker"
            to="/app/tools?tab=tcp"
          />
        </div>
      </section>

      {/* ─── Recent Sessions ─── */}
      <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden border border-outline-variant/30">
        <div className="p-4 sm:p-6 border-b border-surface-container-high flex items-center justify-between">
          <div>
            <h2 className="text-xl font-medium text-on-surface tracking-tight">
              Recent Sessions
            </h2>
            <p className="text-[0.8125rem] text-on-surface-variant">
              Your previous troubleshooting sessions will appear here.
            </p>
          </div>
        </div>
        <Status state={state} />
        {!state.loading && !state.error && (
          <SessionList rows={state.rows?.slice(0, 5) || []} />
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value, note }) {
  return (
    <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-xl flex flex-col justify-between shadow-sm border border-outline-variant/30">
      <div className="pb-2">
        <span className="font-mono text-[0.6875rem] text-on-surface-variant uppercase tracking-wider font-medium">
          {label}
        </span>
      </div>
      <div className="flex items-baseline justify-between pt-1">
        <span className="text-4xl sm:text-5xl font-semibold text-on-surface tracking-tight">
          {value}
        </span>
        <span className="text-[0.8125rem] text-on-surface-variant">
          {note}
        </span>
      </div>
    </div>
  );
}

function ToolCard({ icon, title, description, linkLabel, to }) {
  return (
    <Link
      to={to}
      className="bg-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-sm border border-outline-variant/30 flex flex-col justify-between hover:bg-surface-container-low transition-colors group"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Icon name={icon} size={20} className="text-on-surface-variant" />
        </div>
        <h3 className="text-lg sm:text-xl font-medium text-on-surface">{title}</h3>
        <p className="text-[0.8125rem] text-on-surface-variant">{description}</p>
      </div>
      <div className="pt-5 sm:pt-6">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-on-surface font-semibold group-hover:text-secondary transition-colors">
          <span>{linkLabel}</span>
          <Icon name="arrow_forward" size={16} />
        </span>
      </div>
    </Link>
  );
}
