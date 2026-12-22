# NETHELP

Interactive Network Troubleshooting Assistant for the NUST Computer Networks project.

## Architecture and features

React 19, React Router, Vite and Tailwind CSS 4 provide the interface. FastAPI evaluates versioned JSON decision trees for ten network problems. SQLite and SQLAlchemy store users, recorded answers, diagnosis snapshots and feedback. Argon2id hashes passwords; short lived JWTs identify accounts. Guests use separate opaque credentials. ReportLab generates PDF reports from saved snapshots. Ping, DNS and TCP checks run on the backend with strict destination restrictions.

## Installation (Windows PowerShell)

Use Python 3.12 and a supported Node.js version (22.12 or newer recommended).

From the project root:

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements-dev.txt
npm.cmd --prefix frontend install
```

Start backend in one terminal:

```powershell
cd backend
.venv/Scripts/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers
```

Start frontend in another terminal from the project root:

```powershell
npm.cmd --prefix frontend run dev -- --host 127.0.0.1
```

Open http://127.0.0.1:5173. API documentation: http://127.0.0.1:8000/docs.
Use npm.cmd on Windows if PowerShell blocks npm.ps1.

## Configuration

No environment variables are required for a local demonstration.

- JWT_SECRET: optional for local use; set a private random value of at least 32 characters to retain token validity across backend restarts. Without it the backend generates a process secret. Never commit this value.
- DATABASE_URL: defaults to sqlite:///./nethelp.db, relative to the backend working directory. Keep the existing database; do not reset it. Back it up before moving installations.
- CORS_ORIGINS: comma separated frontend origins; defaults to localhost:5173 and 127.0.0.1:5173.
- DIAGNOSTIC_ALLOWLIST: exact allowed public hostnames or addresses. Default example.com, cloudflare.com, 1.1.1.1, 8.8.8.8. TCP permits only ports 80 and 443.
- VITE_API_URL: frontend API base, default http://localhost:8000/api. Set before starting/building Vite when using a different backend.

Environment variables are read from the process; the backend does not automatically load .env files. Use one backend worker because rate and concurrency limits are process local. Public hosting requires HTTPS and appropriate operational hardening.

## Session behavior

Account JWTs remain in memory and expire after 30 minutes. Reload or expiration requires signing in again; saved account history remains in SQLite. Guest credentials remain in sessionStorage; losing that credential loses access. Guest sessions expire after seven days. Account and guest history never merge. Pending is not counted as resolved or unresolved. Diagnostic results are not saved as troubleshooting sessions.

## Tests

```powershell
cd backend
.venv/Scripts/python -m pytest -q
cd ..
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
node --test frontend/tests/*.test.js
```

See FINAL_AUDIT.md for the final coverage and limitations. Historical frontend QA reports document earlier stages and may contain superseded blockers. contracts/openapi.yaml and contracts/INTEGRATION.md define the current API.

## Demonstration

Continue as guest, select a network problem, answer questions, inspect the explanation and solutions, save feedback, open History and download the PDF. Run the three tools against an allowed destination. Register or sign in to demonstrate separate account history, then log out to return to guest access.

## Team

Abdullah Nawaz, Zain Ul Aabdeen Janjua, Syed Shujah Ali Kazmi
National University of Sciences & Technology (NUST)
