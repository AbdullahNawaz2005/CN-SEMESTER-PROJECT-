# NETHELP

A web app that helps you work out why your network is not working. You pick a problem, answer a few questions, and it gives you the likely cause with steps to fix it. It can also run Ping, DNS and TCP checks for you.

Our Computer Networks semester project at NUST.

## Built with

React, Vite and Tailwind on the front. FastAPI and SQLite on the back. The troubleshooting logic is just JSON decision trees, one per problem, and we cover ten problems. Passwords use Argon2id, logins use JWTs, and the PDF reports come from ReportLab.

## Running it

You need Python 3.12 and Node 22.12 or newer. From the project root:

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python -m pip install -r backend/requirements-dev.txt
npm.cmd --prefix frontend install
```

Backend:

```powershell
cd backend
.venv/Scripts/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 1 --no-proxy-headers
```

Frontend, in a second terminal:

```powershell
npm.cmd --prefix frontend run dev -- --host 127.0.0.1
```

Then open http://127.0.0.1:5173. API docs are at http://127.0.0.1:8000/docs. Use `npm.cmd` if PowerShell blocks `npm.ps1`.

## Settings

Nothing needs setting to run it locally. These are read from the environment, not from a `.env` file:

| Variable | What it does |
| --- | --- |
| `JWT_SECRET` | Keeps logins working when the backend restarts. 32 random characters, never commit it. |
| `DATABASE_URL` | Where the database lives. Defaults to `sqlite:///./nethelp.db` inside `backend`. |
| `CORS_ORIGINS` | Which frontend origins can call the API. |
| `DIAGNOSTIC_ALLOWLIST` | Which hosts the network tools may reach. TCP only allows ports 80 and 443. |
| `VITE_API_URL` | Where the frontend looks for the API. |

Run one backend worker, because the rate limits are per process.

Account tokens sit in memory for 30 minutes, so a refresh means signing in again, but your saved history stays. Guests get their own credential that lasts a week. Guest and account history never mix.

## Tests

```powershell
cd backend
.venv/Scripts/python -m pytest -q
```

```powershell
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run lint
node --test frontend/tests/*.test.js
```

`contracts/openapi.yaml` and `contracts/INTEGRATION.md` describe the API.

## Team

Abdullah Nawaz, Zain Ul Aabdeen Janjua and Syed Shujah Ali Kazmi
National University of Sciences and Technology (NUST)
