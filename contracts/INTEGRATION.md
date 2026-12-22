# NETHELP backend integration

Run from backend with one worker:

```powershell
.venv/Scripts/python -m pip install -r requirements-dev.txt
.venv/Scripts/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers
```

Set JWT_SECRET to a random secret of at least 32 characters for tokens to survive server restarts. Without it, a cryptographically random process secret is generated and restart invalidates tokens. Never commit secrets. SQLite initializes missing tables automatically, preserving existing sessions. Default database: backend/nethelp.db when started from backend. DATABASE_URL overrides it.

## Accounts

POST /api/auth/register: {"name":"Your name","email":"you@example.com","password":"a password of at least 12 characters"}. Passwords must be 12 through 128 characters, names 1 through 100, email at most 254. Emails are trimmed and lowercased. Returns 201 with access_token, token_type bearer, expires_in 1800 and user {id,name,email,created_at}. Duplicate registration returns 409.

POST /api/auth/login: {"email":"you@example.com","password":"your password"}. Returns the same token structure. Unknown email and wrong password both return 401 with the same message. Account creation and login share a global 20 request per minute limit.

Send Authorization: Bearer <access_token> for account operations. GET /api/auth/me returns the user. POST /api/auth/logout revokes that specific token in SQLite, returning {"message":"Signed out"}. Tokens expire in 30 minutes. There is no refresh endpoint. Keep bearer tokens in frontend memory; do not place them in URLs or persistent browser storage. Login again after reload or expiry. Production transport must use HTTPS. No cookies are used, so requests do not need credentials: include.

## Guests and ownership

POST /api/sessions with {"problem_id":"dns"} creates a guest session when Authorization is absent. Store returned guest_token in sessionStorage and send X-Guest-Token on subsequent starts, reads, answers, Back, cancellation, feedback and reports. Each guest session expires seven days after creation. Expired records remain in SQLite but cannot be read. Lost credentials cannot be recovered.

Authenticated starts return guest_token null and save the account owner. An Authorization header always takes precedence; invalid tokens return 401 without falling back to guests. Omit Authorization to access guest history. Account and guest records never merge. Missing credentials return 401; missing, expired or another owner's session returns 404. Accounts retain their own history beyond seven days.

GET /api/sessions returns only the current owner's records, newest first. GET /api/sessions/{id} and /current return saved answers and result or the current question. History search and All/Resolved/Unresolved filtering can use this list. Pending is neither Resolved nor Unresolved. Dashboard counts can derive from these actual records.

POST /answers accepts question_id and option_id. Exact repeated answers return current state; conflicting answers require POST /back. Back removes the last answer, result and feedback and resets resolution to pending. Back and session creation are not automatically retry safe. POST /cancel cancels drafts.

POST /api/sessions/{id}/feedback accepts {"resolved":true} or {"resolved":false} and returns the session with resolution resolved or unresolved. Only diagnosed/inconclusive sessions accept feedback. Repeating feedback overwrites the same record. No automatic resolution or invented continuation path exists.

GET /api/sessions/{id}/report returns application/pdf with an attachment Content-Disposition filename and Cache-Control: no-store. Fetch using the same authorization headers, read the response as a Blob and download it. Reports require a completed result (409 otherwise) and contain only saved session data and current feedback. No report list or diagnostic measurements are added. Content-Disposition is exposed through CORS.

## Diagnostics

POST /api/tools/ping and /dns accept {"host":"example.com"}; /tcp additionally requires integer port 80 or 443. No credentials are required. Defaults allow only example.com, cloudflare.com, 1.1.1.1 and 8.8.8.8. DIAGNOSTIC_ALLOWLIST replaces the exact allowlist. All resolved addresses must be public. Ping and TCP pin the first validated IP and never resolve again at connection time.

Result includes host, server_notice, status, message, address, port, ipv4, ipv6, packets_sent, packets_received, packet_loss_percent, rtt_min_ms, rtt_avg_ms, rtt_max_ms. Unavailable values are null. Status values: resolved, reachable, no_reply, connected, refused, timeout, error. Operational failures return HTTP 200 with status timeout/error, not fabricated metrics. no_reply does not prove the destination is down; TCP timeout does not prove a closed port. Results are not persisted. Display server_notice: Tests run from the NETHELP server, not directly from your device.

Limits remain 30 diagnostic requests per minute globally and four concurrent operations, per process. DNS deadline 3 seconds; Ping deadline 8 seconds after DNS; TCP timeout 3 seconds after DNS. Keep one worker. Do not trust proxy headers. Windows English and Linux C locale Ping output are supported; other output yields unavailable measurements.

## Errors and contract

JSON errors always use {"error":{"code":"401","message":"..."}}. Validation is 422, missing/invalid authentication 401, destination rejection 403, inaccessible session 404, state conflict 409, throttling 429, capacity 503, unexpected errors 500. No stack traces or credentials are returned.

Local CORS allows http://localhost:5173 and http://127.0.0.1:5173. Override CORS_ORIGINS with exact comma separated origins if needed. Authorization and X-Guest-Token headers are allowed. All account and session responses disable caching.

openapi.yaml is generated from the actual FastAPI routes and schemas, including the PDF binary response. Regenerate from backend with .venv/Scripts/python update_contract.py. The test suite compares it exactly to runtime OpenAPI.
