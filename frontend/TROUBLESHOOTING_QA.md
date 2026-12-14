# Troubleshooting integration verification

Date: 14 November 2026

## Scope

Connected existing problem cards to GET /api/problems and POST /api/sessions. Implemented active questions and diagnosis routes using existing tokens and components. Corrected shared headers and sidebar collapse. Landing and dashboard page source and backend source were not changed.

Guest token is stored in sessionStorage and sent as X-Guest-Token. Refresh and returning to the same session URL restore state from the API. Closing the browser session or clearing storage loses access; backend sessions expire after seven days. No credential is shown in the UI. Requests time out after 15 seconds. Answers retry the same question and option; Back retries read current state instead of repeating the mutation. Start is never automatically retried.

## Run locally

From backend: `.venv/Scripts/python -m uvicorn app.main:app`
From frontend: `npm.cmd run dev -- --host 127.0.0.1`
Default API: http://localhost:8000/api. Override with VITE_API_URL if needed. The backend CORS_ORIGINS must include the frontend origin. Guest authentication uses a header, not cookies.

## Results

- Production build passed; lint passed without warnings.
- Backend pytest: 46 passed, existing Starlette TestClient deprecation warning.
- Chromium: all ten categories create sessions, advance dynamically, survive question and result refresh, support Back and reach backend inconclusive results.
- Lost answer response: Retry returns the next question without duplicating an answer.
- Changed branch: diagnosis name and numbered steps exactly match the actual API response, with obsolete answers removed.
- Keep Troubleshooting and Cancel Session verified. Cancelled session URLs return to selection.
- Missing session shows error; no fabricated fallback diagnosis.
- Desktop collapse and reopen, mobile drawer navigation and Escape verified. Correct Network Tools and Diagnosis Results headers verified.
- Question and result document reflow checked at 320, 390, 768 and 1440 CSS pixels. Desktop question and mobile result screenshots inspected.
- Browser regression script: tests/browser-integration.js is a function expression accepted by Playwright MCP browser_run_code_unsafe filename. It assumes frontend 5174 and backend 8001, with VITE_API_URL=http://127.0.0.1:8001/api and CORS_ORIGINS=http://127.0.0.1:5174. QA used a separate integration-test.db, not the existing application database.
- Initial pytest invocation from repository root failed import collection; rerunning from backend passed. Early browser checks assumed a terminal after Yes; corrected to follow actual API branches and await responses.

## Acceptance coverage

C01: Existing styling preserved; exact Stitch comparison unavailable (no exported references or connector).
C02: Questions, answers, explanations and solutions come from the backend. No fake statistics or results added.
C03: Tested reflow widths passed. Browser zoom not tested.
C04: Emulated mobile navigation passed; physical device not tested.
C05: Native modal focus and sidebar Escape/focus handling implemented; complete keyboard audit not performed.
C06: Semantic buttons, headings, status and alert regions; full contrast audit not performed.
C07: Sidebar and spinner respect reduced motion.
C08: Loading, unavailable session and lost answer response tested.
C09/C10: Performance profiling outside this integration verification.
C11: Production JS 295.67 kB (89.93 kB gzip); CSS 29.44 kB (5.98 kB gzip).
C12: No uncaught errors in ten category walkthrough. Expected network errors occurred during deliberate failure tests. Other browser engines not tested.
C13: Field monitoring not applicable to local integration.

## Blockers and limits

Feedback and PDF endpoints are absent from the contract and backend. Their controls are omitted rather than dead or simulated. Resolution remains pending on the backend. No backend functionality was changed.

History and dashboard remain their existing placeholders, so completed sessions are not reflected in dashboard counts or history UI. They were outside this task. Session URLs still restore saved server state with the same guest credential.

No new troubleshooting resume shortcut or automatic redirect from selection was introduced. Preserve the session URL or browser history when navigating away.
