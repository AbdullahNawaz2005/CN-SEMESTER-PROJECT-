import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProblems, createSession } from '../api/client';
import Icon from '../components/Icon';
import { PROBLEM_CATEGORIES } from '../constants';

/**
 * Troubleshoot page — Problem Selection.
 * Shows the ten approved categories as clickable cards in a responsive grid.
 * Follows approved Stitch design 242b05521b784a8cbb6a16e9ea83febb.
 */
export default function TroubleshootPage() {
  const [problems, setProblems] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const lock = useRef(false);
  const alive = useRef(false);
  const navigate = useNavigate();

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await getProblems();
      if (alive.current) setProblems(data);
    } catch {
      if (alive.current) setError('Unable to load problems. Please try again.');
    } finally {
      if (alive.current) setLoading(false);
    }
  }

  useEffect(() => {
    alive.current = true;
    let active = true;
    getProblems()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) setProblems(data);
      })
      .catch(() => {
        if (active) setError('Unable to load problems. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      alive.current = false;
    };
  }, []);

  async function start(id) {
    if (lock.current) return;
    lock.current = true;
    setStarting(true);
    setError('');
    try {
      const view = await createSession(id);
      if (alive.current) navigate(`/app/troubleshoot/session/${view.session_id}`);
    } catch {
      if (alive.current) {
        setError('Unable to open the session. Check your connection before selecting a problem again.');
      }
    } finally {
      lock.current = false;
      if (alive.current) setStarting(false);
    }
  }

  const categoryList =
    problems.length > 0
      ? problems.map((p) => ({
          ...PROBLEM_CATEGORIES.find((c) => c.id === p.id),
          ...p,
        }))
      : PROBLEM_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <h2 className="text-xl font-semibold text-on-surface">Common Problems</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Select the network problem you are experiencing.
        </p>
      </div>

      {loading && (
        <div className="p-4 flex items-center gap-2 text-on-surface-variant font-mono text-xs" role="status">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-outline-variant border-t-primary-container animate-spin" />
          <span>Loading categories...</span>
        </div>
      )}
      {starting && (
        <div className="p-4 flex items-center gap-2 text-on-surface-variant font-mono text-xs" role="status">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-outline-variant border-t-primary-container animate-spin" />
          <span>Starting troubleshooting session...</span>
        </div>
      )}
      {error && (
        <div role="alert" className="p-4 rounded-xl border border-error/30 bg-error-container/20 text-xs text-error flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="underline font-medium hover:opacity-80">
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categoryList.map((cat) => (
          <button
            key={cat.id}
            className="group text-left bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/40
                       hover:border-outline hover:shadow-md hover:bg-surface-container-low/50 transition-all duration-200
                       flex flex-col justify-start cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={starting}
            onClick={() => start(cat.id)}
            type="button"
          >
            <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-on-surface mb-4 group-hover:bg-primary-container group-hover:text-on-primary transition-colors">
              <Icon name={cat.icon || 'help_outline'} size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-on-surface mb-1">{cat.name}</h3>
              <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">{cat.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
