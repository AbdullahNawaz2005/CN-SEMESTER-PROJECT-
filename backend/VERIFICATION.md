# Backend verification

14 November 2026: Uvicorn started successfully with one worker, completed SQLite schema initialization, and served GET /api/problems with HTTP 200 and ten categories. Stopped the verification server afterward.

The complete suite passes 70 tests, including the 46 previous tests. Network tests use mocked boundaries. Account tests cover Argon2id storage, login, duplicate registration, invalid credentials, JWT expiration and invalid claims, revocation, guest/account separation, session ownership, feedback, PDF authorization and content, CORS and exact generated contract equality.

PDF QA fixture in qa/report-test.pdf was rendered to qa/report-test-0.png and visually inspected: readable text, no clipping, clean section spacing and page footer. This is explicit test data, not a production record. verify_pdf.py is an optional QA helper requiring PyMuPDF; it is not a runtime dependency.

One upstream Starlette TestClient deprecation warning remains. No test failures. Diagnostics retain all prior destination validation, numeric IP pinning, timeout and single worker limits.
