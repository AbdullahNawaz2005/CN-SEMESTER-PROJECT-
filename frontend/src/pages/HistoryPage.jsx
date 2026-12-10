import { useState } from 'react';
import { Status, SessionList } from '../components/Sessions';
import { useSessions } from '../components/sessionData';
import Icon from '../components/Icon';

export default function HistoryPage() {
  const state = useSessions();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredRows = (state.rows || []).filter((r) => {
    const matchesFilter = filter === 'all' || r.resolution === filter;
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      (r.problem_name || '').toLowerCase().includes(term) ||
      (r.result?.name || '').toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* ─── Search and Filters Container ─── */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden flex flex-col">
        <div className="p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-surface-container-low/40 border-b border-outline-variant/30">
          <div className="relative flex-1 max-w-md">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
              <Icon name="search" size={18} />
            </span>
            <input
              aria-label="Search by problem or diagnosis"
              placeholder="Search by problem or diagnosis"
              className="w-full pl-9 pr-4 py-2 bg-surface-container-lowest border border-outline-variant/60 rounded-lg text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary-container transition-colors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-1.5" role="group" aria-label="Status filters">
            {['all', 'resolved', 'unresolved'].map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono capitalize transition-colors ${
                    active
                      ? 'bg-primary-container text-on-primary font-semibold shadow-sm'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <Status state={state} />

        {!state.loading && !state.error && (
          state.rows?.length > 0 && filteredRows.length === 0 ? (
            <div className="p-8 text-center text-sm text-on-surface-variant">
              No matching sessions found.
            </div>
          ) : (
            <SessionList rows={filteredRows} />
          )
        )}
      </div>
    </div>
  );
}
