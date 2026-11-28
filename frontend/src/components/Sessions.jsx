import { Link } from 'react-router-dom';
import Icon from './Icon';

export function Status({ state }) {
  return (
    <>
      {state.loading && (
        <div className="p-8 flex items-center justify-center gap-3 text-on-surface-variant font-mono text-xs" role="status">
          <span className="w-4 h-4 rounded-full border-2 border-outline-variant border-t-primary-container animate-spin" />
          <span>Loading sessions...</span>
        </div>
      )}
      {state.error && (
        <div className="p-4 mx-4 my-3 rounded-lg bg-error-container/30 border border-error/20 flex items-center justify-between text-xs text-error" role="alert">
          <span>{state.error}</span>
          <button
            className="px-3 py-1 rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors"
            onClick={state.retry}
            type="button"
          >
            Retry
          </button>
        </div>
      )}
    </>
  );
}

export function SessionList({ rows }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant">
          <Icon name="manage_history" size={24} />
        </div>
        <h3 className="text-lg font-medium text-on-surface">
          No troubleshooting sessions yet
        </h3>
        <p className="text-xs sm:text-sm text-on-surface-variant max-w-md">
          Your previous troubleshooting sessions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="session-table w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low text-on-surface-variant font-mono text-xs uppercase tracking-wider border-b border-outline-variant/40">
            <th className="py-3 px-4 font-medium">Problem</th>
            <th className="py-3 px-4 font-medium">Date</th>
            <th className="py-3 px-4 font-medium">Diagnosis</th>
            <th className="py-3 px-4 font-medium">Status</th>
            <th className="py-3 px-4 font-medium text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/30">
          {rows.map((row) => {
            const isResolved = row.resolution === 'resolved';
            const isUnresolved = row.resolution === 'unresolved';
            const dateStr = row.created_at ? new Date(row.created_at).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            }) : 'Recent';

            return (
              <tr key={row.session_id} className="hover:bg-surface-container-low/50 transition-colors">
                <td className="py-3.5 px-4 text-sm font-medium text-primary">
                  {row.problem_name}
                </td>
                <td className="py-3.5 px-4 font-mono text-xs text-on-surface-variant whitespace-nowrap">
                  {dateStr}
                </td>
                <td className="py-3.5 px-4 text-sm text-on-surface-variant">
                  {row.result?.name || (row.status === 'cancelled' ? 'Cancelled' : 'In progress')}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  {isResolved ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-secondary-container text-on-secondary-container font-mono text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                      Resolved
                    </span>
                  ) : isUnresolved ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-surface-container text-on-surface font-mono text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-outline" />
                      Unresolved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-mono text-xs">
                      Pending
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <Link
                    to={`/app/history/${row.session_id}`}
                    className="font-mono text-xs text-primary hover:text-secondary underline underline-offset-4 py-1 px-2 rounded transition-colors"
                  >
                    View Details
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
