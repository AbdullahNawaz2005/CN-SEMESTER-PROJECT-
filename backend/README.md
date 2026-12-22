# NETHELP backend

Complete backend: rule based troubleshooting for ten categories, guest and account sessions, Argon2id password hashing, expiring revocable JWT authentication, feedback, saved history, authorized PDF reports, and restricted server diagnostics.

See ../contracts/INTEGRATION.md for exact startup commands, configuration, credentials, ownership, endpoint behavior, response formats and limits. See ../contracts/openapi.yaml for the generated API contract.

Run from backend:

```powershell
.venv/Scripts/python -m pip install -r requirements-dev.txt
.venv/Scripts/python -m pytest -q
.venv/Scripts/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers
```

One worker is required for process local rate and concurrency limits. Set JWT_SECRET to a random secret of at least 32 characters to retain token validity across restarts; the default process secret intentionally invalidates tokens on restart. SQLite schema initialization adds the auth_sessions table without deleting previous data. Existing session tables remain compatible.
