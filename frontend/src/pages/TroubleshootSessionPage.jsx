import { ResultActions } from './SessionDetailsPage';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { cancelSession, getCurrentQuestion, goBack, submitAnswer } from '../api/client';
import Icon from '../components/Icon';

export default function TroubleshootSessionPage({ results = false }) {
  const { id } = useParams();
  return <Session key={id} id={id} results={results} />;
}

function Session({ id, results }) {
  const [view, setView] = useState(null);
  const [busy, setBusy] = useState('Loading session...');
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const alive = useRef(false);
  const dialog = useRef(null);
  const heading = useRef(null);

  async function perform(action, retry = action, label = 'Loading session...') {
    if (lock.current) return;
    lock.current = true;
    setBusy(label);
    setError(null);
    try {
      const data = await action();
      if (alive.current) setView(data);
    } catch (e) {
      if (alive.current) {
        setError({
          message:
            e.status === 404 || e.status === 422
              ? 'This session is unavailable. It may have expired or belong to another browser session.'
              : e.message,
          retry,
        });
      }
    } finally {
      lock.current = false;
      if (alive.current) setBusy(false);
    }
  }

  const read = () => getCurrentQuestion(id);

  useEffect(() => {
    alive.current = true;
    let active = true;
    getCurrentQuestion(id)
      .then((data) => {
        if (active) setView(data);
      })
      .catch((e) => {
        if (active) {
          setError({
            message:
              e.status === 404 || e.status === 422
                ? 'This session is unavailable. It may have expired or belong to another browser session.'
                : e.message,
            retry: () => getCurrentQuestion(id),
          });
        }
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
      alive.current = false;
    };
  }, [id]);

  useEffect(() => {
    if (!busy) heading.current?.focus();
  }, [view?.question?.id, busy]);

  if (view?.status === 'cancelled') return <Navigate to="/app/troubleshoot" replace />;
  if (view && !busy && !error) {
    const complete = view.status === 'diagnosed' || view.status === 'inconclusive';
    if (complete !== results) {
      return <Navigate to={`/app/troubleshoot/${complete ? 'results' : 'session'}/${id}`} replace />;
    }
  }

  const question = view?.question;
  const result = view?.result;

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {busy && (
        <div role="status" className="p-4 flex items-center gap-3 text-on-surface-variant font-mono text-xs">
          <span
            aria-hidden="true"
            className="w-4 h-4 rounded-full border-2 border-outline-variant border-t-primary-container animate-spin motion-reduce:animate-none"
          />
          <span>{busy}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-error/30 bg-error-container/20 p-5 space-y-3">
          <p className="text-sm text-error">{error.message}</p>
          <button
            className="px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest text-sm font-medium hover:bg-surface-container-low transition-colors"
            disabled={!!busy}
            onClick={() => perform(error.retry)}
            type="button"
          >
            Retry
          </button>
        </div>
      )}

      {/* ─── Question State ─── */}
      {question && (
        <section
          aria-busy={!!busy}
          className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 p-6 sm:p-8 space-y-6"
        >
          {/* Active Context Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant/40">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-secondary-container/50 text-on-secondary-container font-mono text-xs font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              {view?.problem_name || 'Troubleshoot'}
            </span>
            <span className="font-mono text-xs text-on-surface-variant font-medium">
              Question {question.number}
            </span>
          </div>

          {/* Question Text */}
          <div className="space-y-2">
            <h2
              ref={heading}
              tabIndex={-1}
              className="text-xl sm:text-2xl font-semibold text-on-surface tracking-tight leading-snug outline-none"
            >
              {question.text}
            </h2>
          </div>

          {/* Answer Options */}
          <div className="flex flex-col gap-3">
            {question.options.map((option) => (
              <button
                key={option.id}
                className="group text-left p-4 rounded-xl bg-surface border border-outline-variant/60 hover:bg-surface-container-low/80 hover:border-outline transition-all duration-150 flex items-start gap-3.5 w-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!!busy || !!error}
                onClick={() =>
                  perform(
                    () => submitAnswer(id, question.id, option.id),
                    undefined,
                    'Loading next question...'
                  )
                }
                type="button"
              >
                <div className="mt-0.5 w-5 h-5 rounded-full border border-outline-variant bg-surface-container-lowest flex items-center justify-center shrink-0 group-hover:border-primary-container transition-colors">
                  <div className="w-2 h-2 rounded-full bg-primary-container opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm sm:text-base font-semibold text-on-surface group-hover:text-primary transition-colors">
                    {option.text}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Navigation Bar */}
          <div className="flex items-center justify-between pt-4 border-t border-outline-variant/40">
            <button
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              disabled={!!busy || !!error || !view?.answers?.length}
              onClick={() => perform(() => goBack(id), read)}
              type="button"
            >
              <Icon name="arrow_back" size={18} />
              <span>Back</span>
            </button>
            <button
              className="text-on-surface-variant hover:text-error text-sm font-medium transition-colors px-3 py-2"
              disabled={!!busy}
              onClick={() => dialog.current?.showModal()}
              type="button"
            >
              Cancel Session
            </button>
          </div>
        </section>
      )}

      {/* ─── Results State ─── */}
      {result && (
        <div className="space-y-6">
          {/* 1. Editorial Diagnosis Header Block */}
          <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-secondary-container/50 text-on-secondary-container font-mono text-xs font-semibold uppercase tracking-wider w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              {view?.problem_name || 'Diagnosis'}
            </span>
            <h1
              ref={heading}
              tabIndex={-1}
              className="text-2xl sm:text-3xl font-semibold text-primary tracking-tight outline-none"
            >
              {result.name}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant max-w-2xl leading-relaxed">
              {result.explanation}
            </p>
          </section>

          {/* 2. Why this result? */}
          <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-primary">Why this result?</h2>
            {result.supporting_answers && result.supporting_answers.length > 0 && (
              <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-2.5">
                <p className="text-sm text-primary font-medium">Your answers indicate that:</p>
                <ul className="flex flex-col gap-2 text-sm text-on-surface-variant pl-1">
                  {result.supporting_answers.map((answer) => (
                    <li key={answer.question_id} className="flex items-start gap-2">
                      <span className="text-secondary mt-0.5 shrink-0">
                        <Icon name="check_circle" size={18} />
                      </span>
                      <span>
                        <strong className="text-on-surface font-medium">{answer.question_text}:</strong>{' '}
                        {answer.option_text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* 3. Suggested Solutions */}
          <section className="bg-surface-container-lowest p-6 sm:p-8 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-primary">Suggested Solutions</h2>
            <ol className="flex flex-col gap-3 [counter-reset:step]">
              {result.steps?.map((step, index) => (
                <li
                  key={index}
                  className="bg-surface-container-low p-4 rounded-lg flex items-start gap-4 text-sm sm:text-base text-primary font-medium leading-relaxed [counter-increment:step] before:content-[counter(step)] before:w-7 before:h-7 before:rounded-lg before:bg-primary-container before:text-on-primary before:font-mono before:text-xs before:font-semibold before:flex before:items-center before:justify-center before:shrink-0 before:select-none"
                >
                  {step}
                </li>
              ))}
            </ol>
          </section>

          {/* 4. Feedback & PDF Download */}
          <ResultActions view={view} onUpdate={setView} />

          {/* 5. Navigation Row */}
          <div className="pt-2">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-outline-variant bg-surface-container-lowest text-primary text-sm font-medium hover:bg-surface-container-low transition-colors shadow-sm"
            >
              <Icon name="arrow_back" size={16} />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      )}

      {!view && !busy && (
        <div className="text-center py-12">
          <Link
            to="/app/troubleshoot"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary text-sm font-mono font-medium shadow-sm hover:bg-charcoal transition-all"
          >
            <span>Return to Troubleshoot</span>
            <Icon name="arrow_forward" size={16} />
          </Link>
        </div>
      )}

      {/* ─── Cancel Confirmation Modal ─── */}
      <dialog
        ref={dialog}
        aria-labelledby="cancel-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-surface-container-lowest text-on-surface p-6 shadow-xl backdrop:bg-black/30 border border-outline-variant/30"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <div className="flex items-start gap-4 mb-4">
          <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 text-on-surface">
            <Icon name="warning" size={22} />
          </div>
          <div className="flex-1">
            <h2 id="cancel-title" className="text-lg font-semibold text-on-surface leading-tight">
              Cancel troubleshooting session?
            </h2>
            <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
              Your current progress in this diagnostic session will be discarded. You can start a new session at any time.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant/30">
          <button
            autoFocus
            className="px-4 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-medium transition-colors"
            onClick={() => dialog.current?.close()}
            type="button"
          >
            Keep Troubleshooting
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-error transition-colors text-sm font-medium"
            disabled={!!busy}
            onClick={() => {
              dialog.current?.close();
              perform(() => cancelSession(id));
            }}
            type="button"
          >
            Cancel Session
          </button>
        </div>
      </dialog>
    </div>
  );
}
