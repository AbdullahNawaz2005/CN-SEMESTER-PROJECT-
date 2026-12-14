# Authentication integration QA

14 November 2026

Frontend only. Existing Login and Registration layouts retained. Added form validation, password visibility, guarded submissions, error states, API registration/login, current user retrieval, header account menu and server logout. JWT stays in memory. Requests prefer account authorization and never send guest credentials alongside it. Owner changes remount private views to clear previous account data. Expiration clears account state and redirects to login with a message.

Contract limitation: no refresh endpoint exists and persistent JWT storage is forbidden. Full page reload requires login again. Existing account sessions can then be read again from the backend. Guest credentials remain separate in sessionStorage. No silent merge occurs.

Build and lint passed. Three Node tests passed, covering auth header precedence, logout guest restoration, timer expiry, status mappings and tools copy regression.

Live Chromium checks passed: registration, current user retrieval, logout, invalid credentials, login, authenticated troubleshooting, confirmed feedback, reopening saved results, PDF download, guest denial when requesting an account session, and actual DNS/Ping/TCP results. Password visibility, reload returning to guest mode and 390 pixel login overflow check passed. API expiration handling tested with an injected 401; timer tested with shortened duration. A real 30 minute expiry wait was not performed.

Guest troubleshooting and six issue fixes were verified in SIX_ISSUES_QA.md and regression tests remain passing. Full cross browser, physical device and accessibility audits were not performed. No backend source or contract changes.
