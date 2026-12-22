import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSession, getSessionReport, submitFeedback } from '../api/client';
import Icon from '../components/Icon';

export function ResultActions({ view, onUpdate }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const [confirmation, setConfirmation] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  async function act(action) {
    if (lock.current) return;
    lock.current = true;
    setConfirmation('');
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (e) {
      setError(e.message || 'Operation failed. Please try again.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const isResolved = view.resolution === 'resolved';
  const isUnresolved = view.resolution === 'unresolved';

  return (
    <div className="space-y-4">
      <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col gap-4">
        <h2 className="text-lg sm:text-xl font-semibold text-primary">
          Did this solve your problem?
        </h2>

        {!isResolved && !isUnresolved ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              disabled={busy}
              className="bg-primary-container hover:bg-charcoal text-on-primary px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
              onClick={() =>
                act(async () => {
                  const updated = await submitFeedback(view.session_id, true);
                  onUpdate(updated);
                  setConfirmation(updated.resolution === 'resolved' ? 'Saved as resolved.' : 'Saved as unresolved.');
                })
              }
              type="button"
            >
              <Icon name="check" size={18} />
              <span>Yes, it worked</span>
            </button>
            <button
              disabled={busy}
              className="bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant text-primary px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm disabled:opacity-50"
              onClick={() =>
                act(async () => {
                  const updated = await submitFeedback(view.session_id, false);
                  onUpdate(updated);
                  setConfirmation(updated.resolution === 'resolved' ? 'Saved as resolved.' : 'Saved as unresolved.');
                })
              }
              type="button"
            >
              <span>No, still having issues</span>
            </button>
          </div>
        ) : isResolved ? (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-secondary-container/40">
            <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name="check" size={20} />
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="text-base font-semibold text-primary">Problem Resolved</h3>
              <p className="text-sm text-on-surface-variant">
                Problem resolved. Thank you for your feedback.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-surface-container">
            <div className="w-8 h-8 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0">
              <Icon name="help_outline" size={20} />
            </div>
            <div className="flex flex-col gap-0.5">
              <h3 className="text-base font-semibold text-primary">Issue Unresolved</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                Saved as unresolved. You can update this when the problem is fixed.
              </p>
            </div>
          </div>
        )}

        {isUnresolved && view.result && <button type="button" disabled={busy}
          className="self-start bg-primary-container text-on-primary px-4 py-2.5 rounded-lg text-sm disabled:opacity-50"
          onClick={() => act(async () => {
            const updated = await submitFeedback(view.session_id, true);
            onUpdate(updated);
            setConfirmation(updated.resolution === 'resolved' ? 'Saved as resolved.' : 'Status saved.');
          })}>Mark as Resolved</button>}
        {confirmation && <p role="status">{confirmation}</p>}
        {/* Download Report Button */}
        <div className="pt-2 flex items-center gap-3">
          <button
            disabled={busy}
            className="bg-surface-container-lowest hover:bg-surface-container-low border border-outline-variant text-primary px-4 py-2.5 rounded-lg text-sm font-medium shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            onClick={() =>
              act(async () => {
                const blob = await getSessionReport(view.session_id);
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `NETHELP_Report_${view.session_id || 'session'}.pdf`;
                a.click();
                setDownloadSuccess(true);
                setTimeout(() => {
                  URL.revokeObjectURL(url);
                  setDownloadSuccess(false);
                }, 3000);
              })
            }
            type="button"
          >
            <Icon name={downloadSuccess ? 'check' : 'download'} size={18} />
            <span>{downloadSuccess ? 'Download Started' : 'Download Report'}</span>
          </button>
        </div>

        {busy && (
          <p role="status" className="text-xs font-mono text-on-surface-variant flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-outline-variant border-t-primary-container animate-spin" />
            <span>Updating session...</span>
          </p>
        )}
        {error && (
          <p role="alert" className="text-xs text-error font-medium">
            {error}
          </p>
        )}
      </section>
    </div>
  );
}

export default function SessionDetailsPage() {
  const { id } = useParams();
  const [view, setView] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getSession(id)
      .then((v) => {
        if (active) setView(v);
      })
      .catch((e) => {
        if (active) setError(e.message || 'Session not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top back navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/app/history"
          className="inline-flex items-center gap-1.5 text-on-surface-variant hover:text-on-surface transition-colors py-1 text-sm font-medium"
        >
          <Icon name="arrow_back" size={18} />
          <span>Back to History</span>
        </Link>
      </div>

      {loading && (
        <div className="p-8 flex items-center justify-center gap-3 text-on-surface-variant font-mono text-xs" role="status">
          <span className="w-4 h-4 rounded-full border-2 border-outline-variant border-t-primary-container animate-spin" />
          <span>Loading session details...</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-5 rounded-xl border border-error/30 bg-error-container/20 text-sm text-error">
          {error}
        </div>
      )}

      {view && (
        <>
          {/* Header */}
          <div>
            <h1 className="text-2xl font-semibold text-primary tracking-tight">
              Session Details
            </h1>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
              View your previous network problem and suggested solutions.
            </p>
          </div>

          {/* 1. Summary Card */}
          <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-outline-variant/30">
              <h2 className="text-lg sm:text-xl font-medium text-primary">
                {view.problem_name}
              </h2>
              <div>
                {view.resolution === 'resolved' ? (
                  <span className="inline-flex items-center gap-1.5 bg-secondary-container px-3 py-1 rounded-lg text-on-secondary-container font-mono text-xs font-medium">
                    <span className="w-2 h-2 rounded-full bg-secondary inline-block" />
                    Resolved
                  </span>
                ) : view.resolution === 'unresolved' ? (
                  <span className="inline-flex items-center gap-1.5 bg-surface-container px-3 py-1 rounded-lg text-on-surface font-mono text-xs font-medium">
                    <span className="w-2 h-2 rounded-full bg-outline inline-block" />
                    Unresolved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-surface-container-high px-3 py-1 rounded-lg text-on-surface-variant font-mono text-xs font-medium">
                    Pending
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-surface-container-low p-4 rounded-lg">
                <span className="font-mono text-xs text-on-surface-variant block mb-1 uppercase tracking-wider">
                  Date Recorded
                </span>
                <span className="text-sm font-medium text-primary">
                  {view.created_at
                    ? new Date(view.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'Recent'}
                </span>
              </div>
              <div className="bg-surface-container-low p-4 rounded-lg">
                <span className="font-mono text-xs text-on-surface-variant block mb-1 uppercase tracking-wider">
                  Likely Diagnosis
                </span>
                <span className="text-sm font-medium text-primary">
                  {view.result?.name || (view.status === 'cancelled' ? 'Session Cancelled' : 'In Progress')}
                </span>
              </div>
            </div>
          </section>

          {/* 2. Your Answers Card */}
          {view.answers && view.answers.length > 0 && (
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
                <span className="text-secondary">
                  <Icon name="help_outline" size={20} />
                </span>
                <h2 className="text-lg font-medium text-primary">Your Answers</h2>
              </div>
              <div className="space-y-3">
                {view.answers.map((answer) => (
                  <div
                    key={answer.question_id}
                    className="p-4 bg-surface-container-low rounded-lg space-y-2"
                  >
                    <p className="text-sm font-medium text-primary leading-snug">
                      {answer.question_text}
                    </p>
                    <div className="inline-flex items-center px-3 py-1 rounded-lg bg-surface-container-lowest text-primary font-mono text-xs shadow-sm">
                      Answer: {answer.option_text}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 3. Why This Result? & Suggested Solutions */}
          {view.result && (
            <>
              <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30 space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
                  <span className="text-secondary">
                    <Icon name="psychology" size={20} />
                  </span>
                  <h2 className="text-lg font-medium text-primary">Why This Result?</h2>
                </div>
                <p className="text-sm text-on-surface leading-relaxed">
                  {view.result.explanation}
                </p>
              </section>

              <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-outline-variant/30">
                  <span className="text-secondary">
                    <Icon name="checklist" size={20} />
                  </span>
                  <h2 className="text-lg font-medium text-primary">Suggested Solutions</h2>
                </div>
                <ol className="flex flex-col gap-3 [counter-reset:step]">
                  {view.result.steps?.map((step, index) => (
                    <li
                      key={index}
                      className="bg-surface-container-low p-4 rounded-lg flex items-start gap-4 text-sm text-primary font-medium leading-relaxed [counter-increment:step] before:content-[counter(step)] before:w-6 before:h-6 before:rounded-md before:bg-primary-container before:text-on-primary before:font-mono before:text-xs before:font-semibold before:flex before:items-center before:justify-center before:shrink-0 before:select-none"
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              </section>

              <ResultActions view={view} onUpdate={setView} />
            </>
          )}
        </>
      )}
    </div>
  );
}
