# Final application audit

14 November 2026. This report supersedes earlier stage blockers in frontend QA notes.

## Results

Backend: 70 tests passed, one upstream Starlette TestClient deprecation warning. Tests cover every reachable branch/terminal of all ten trees; API progression, idempotent answers, Back, cancellation, account validation, hashing, JWT claims/revocation, ownership isolation, feedback, PDF contents, destination restrictions, IP pinning, timeouts, rate/concurrency limits and exact OpenAPI equality.

Frontend: production build and lint passed after fixes. All three Node tests passed. Build JS gzip approximately 96.27 kB, CSS gzip 7.26 kB.

Browser: the final walkthrough completed ten category flows with Back and unresolved feedback before a case sensitive filter selector timed out. Follow-up checks are recorded in the final assistant response. Earlier live browser evidence in AUTH_QA.md and SIX_ISSUES_QA.md covers registration/login/logout, bad credentials, guest/account isolation, real DNS/Ping/TCP, feedback, PDF downloads and expiration injection. These are historical checks, not all rerun in this final pass.

SQLite was opened read only: integrity_check returned ok; foreign_key_check returned no violations; no stored user hash was outside the Argon2id format. Existing database was not deleted or reset. Browser audit used frontend/final-audit.db after starting a separate backend process. Automated backend tests use temporary databases.

## Fixes

- Corrected missing favicon reference to the existing favicon.svg.
- Restored stacked mobile history rows while preserving the desktop table.
- Reduced motion now stops shared loading spinners.
- Problem loading errors now display a recoverable error instead of silently hiding backend failure.
- Simplified problem selection wording.
- Added root README with exact installation/startup/test commands and configuration; replaced template frontend README.
- Added root ignore rules for secrets, databases, environments, dependency/build/cache artifacts and browser outputs.

## Security and limitations

Argon2id, audience/issuer/expiry checked HS256 JWTs and database revocation are in place. JWTs are memory only; reload requires login. Guests use hashed opaque bearer credentials and seven day access limits. Ownership is checked on reads, mutations and reports. No automatic guest/account merging. Diagnostics validate all resolved addresses and pin numeric public IPs; fixed subprocess argument lists avoid shell injection. TCP is restricted to 80/443. One worker is required for process local limits.

No Git repository exists at the project root, so committed-secret history cannot be audited. Ignore rules prevent future accidental staging but do not remove existing private database files from a manually created submission ZIP. Exclude databases, .venv, node_modules, environment secrets and browser artifacts when packaging. Preserve the user's original database separately.

Not a production security certification: no penetration test or dependency vulnerability scan performed. Session creation has no dedicated rate limit; expired guest records remain stored. Use local demonstration deployment. Public deployment requires HTTPS and operational review.

Full keyboard/accessibility/contrast, physical devices, cross browser, zoom and performance profiling were not exhaustively tested. Exact Stitch comparison unavailable. Not every visible control was individually exercised in this final pass; major flows have automated and historical browser coverage. PDF content is checked by backend tests; final PDF visual rendering was not rerun.

## Readiness

Suitable for a local university demonstration with the documented limitations. README.md contains exact commands. No scope expansion or backend behavior changes were made in this audit.
