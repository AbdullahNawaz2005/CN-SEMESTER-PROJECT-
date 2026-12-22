# NETHELP MASTER PLAN

**Project:** NETHELP — Interactive Network Troubleshooting Assistant  
**Course:** Computer Networks (CN), NUST  
**Team:** Abdullah Nawaz, Zain Ul Aabdeen, Syed Shujah Ali Kazmi  
**Status:** Planning handoff, dated 14 November 2026  
**Purpose:** Single source of truth for a fresh development chat and for implementation with Antigravity, Google Stitch MCP, and Codex.

> **Read this entire document before writing code.** This is an agreed implementation scope, not an invitation to brainstorm or add features. The original development planning took place in a separate chat. Do not ask the user to repeat decisions already documented here. If implementation details are missing, select the simplest safe option that preserves this plan; flag material deviations rather than expanding scope. This handoff does not mean code has already been implemented or that any Stitch mockup is a functional application.

---

## 1. Project intent and original assignment

NETHELP is a **Computer Networks**, not an AI course, project. Its purpose is to guide users through common connectivity problems, help identify likely causes using a rule-based expert system and decision trees, recommend steps to fix issues, and record whether those steps worked. Networking concepts and real, bounded diagnostics are central.

The assignment table describes:

- Title: **NETHELP — Interactive Network Troubleshooting Assistant**.
- Category: IT support and education.
- Approach: Rule-based expert system, decision trees, knowledge base, web forms.
- Description: Web application guiding users through connectivity problems and recording resolutions. A campus helpdesk dataset **or** explainable diagnostics is an extension, not a requirement to fabricate a dataset or build a large ML system.

**No machine learning training, chatbot, LLM API, packet sniffer, host discovery, or sophisticated network monitoring is required.** The core intelligent behavior is deterministic rules grounded in explicitly recorded answers. Explainable diagnosis is part of the approved implementation; a campus helpdesk dataset is not selected.

### Success criteria

1. A guest or registered user can select one of ten network issue categories and follow an adaptive question flow.
2. The backend selects questions and diagnoses using versioned decision trees/rules rather than a frontend hardcoded quiz or generative model.
3. A completed diagnosis shows likely cause, accurately grounded explanation, suggested steps, and a way to record whether the steps helped.
4. Actual backend-side Ping, DNS, and restricted TCP connectivity checks run and return genuine results, errors, or timeouts.
5. Saved sessions can be viewed; reports can be exported; signed-in users see only their own data.
6. The interface follows the approved Stitch designs, without filler labels or dead controls.

---

## 2. Locked scope

### 2.1 Compulsory features, all retained

1. Interactive troubleshooting assistant.
2. Rule-based expert system.
3. Adaptive decision-tree troubleshooting.
4. **Backend** networking knowledge base, containing problems, rules, causes, explanations, solutions.
5. Step-by-step suggested fixes.
6. Responsive web interface.
7. Troubleshooting history, including saved outcomes.
8. Networking education **within relevant diagnosis explanations and solutions**, not a standalone article library.

### 2.2 Selected additional features, all retained

1. DNS lookup.
2. TCP port checker.
3. Dashboard with session information and shortcuts.
4. Export diagnostic report as PDF.
5. Troubleshooting feedback, including resolved/unresolved outcome.
6. Ping test.

### 2.3 Optional enhancement selected for implementation

- Basic user accounts: registration, sign in, sign out, authenticated saved history. Authentication never blocks guest troubleshooting. Build this after core troubleshooting works; do not omit it from the planned final scope unless the user later changes scope.

### 2.4 Explicitly excluded

- **No standalone Knowledge Base page, article catalog, or Knowledge Base sidebar item.** The backend knowledge base remains mandatory.
- No separate Reports page. Download reports from diagnosis results or session details.
- No Settings page, admin editor, administrator roles, notifications, chatbot, social login, email verification, forgot-password workflow, payments, subscription plans, maps, network discovery, device scans, bandwidth monitors, traceroute, arbitrary network scanners, or advanced DNS record analyzers.
- No fabricated live status, guessed gateway, daemon process, version, node region, telemetry guarantee, network health score, experimental data, or session IDs used as decoration.
- No promotional troubleshooting banner or duplicate Start Troubleshooting CTA in the internal dashboard. The sidebar already provides Troubleshoot.
- No interface buttons with undefined functions. No decorative pretend controls or mockups masquerading as live diagnostics.

### 2.5 Ten supported troubleshooting categories

1. WiFi not connecting.
2. Connected to WiFi but no internet.
3. Slow internet.
4. Frequent disconnections.
5. DNS resolution problems.
6. DHCP or IP address assignment issues.
7. Incorrect default gateway.
8. Ethernet connection problems.
9. High latency or packet loss.
10. Website or server unreachable.

**Each category** must have a meaningful adaptive tree (target at least three branch decisions in its coverage), explicit handling for uncertainty such as “Not sure” where relevant, at least one defensible diagnosis, and numbered solution steps. The system must be honest when answers are insufficient, rather than force a false diagnosis. Test each reachable branch and terminal condition.

---

## 3. Approved design direction

### 3.1 What the user wants

- **Landing page:** short, visually polished, modern and creative within reason, an introduction to the product rather than a diagnostic workspace.
- **Inside application:** sober, clean, readable, attractive **professional software**, not a portfolio, marketing website, fictional networking console, or experimental art interface.
- The research ZIP `Front end creative research.zip` is **general modern-UI reference material**, not a codebase or a mandatory visual template. Transfer the relevant standards, not its complexity or specific websites.
- Unslop reference: <https://github.com/heydamir/unslop>. Use its anti-generic-design principles, but preserve user-approved aesthetic and functionality. Do not give Unslop permission to alter the scope or colors. Installation/availability must be checked at implementation time; no dependency is required solely to use its principles.
- Keep the *existing approved Stitch screens* as primary visual references and retrieve them using Stitch MCP in Antigravity. The approved direction and subsequent cleanup instructions override text or extra controls in older mockups.

### 3.2 Color system, selected by user

| Token | Suggested value | Role |
|---|---|---|
| Primary white | `#FFFFFF` | Main surfaces |
| Warm off-white | `#F5F5F2` | Secondary background |
| Charcoal | `#292B29` | Primary text, buttons, emphasis |
| Mid grey | `#555852` | Secondary text |
| Muted olive | `#788566` | Extremely sparse accents |

Exact hexes were proposed as starting tokens; palette **direction is user-approved**. White and dark greys dominate. Olive is icing on the cake, roughly 5% of visual emphasis, never the overall green theme. Use semantic error/warning/success colors only where functional and with accessible text/indicators. Start with **light theme only**. No unapproved dark-mode toggle.

### 3.3 Type, composition, motion, accessibility

- Contemporary sans-serif for interface (e.g., Geist or Inter); restrained monospace only for real networking values such as IP addresses, port numbers, durations.
- Strong readable hierarchy; no unreadably small micro-labels or low-contrast grey copy.
- Consistent spacing, component radii, borders and icons; use a small design token system. Familiar conventional controls are valid.
- Limited hover/interaction animations, approximately 120–220ms where appropriate, respecting `prefers-reduced-motion`. No distracting perpetual effects or heavy 3D/video/scroll libraries by default.
- Desktop sidebar; responsive mobile navigation or drawer; intentional tablet layout; no horizontal overflow. Keyboard access, visible focus, semantic labels, and proper touch targets.
- Keep marketing and in-app visual language related without forcing landing-page effects into working screens.
- Avoid gratuitous card grids, decorative badges, meaningless technical jargon, generic marketing slogans, heavy glows, glassmorphism, purposeless gradient backgrounds, and invented metrics.

### 3.4 Critical visible-copy rule

**No hyphens or dash characters in user-facing text.** This includes headings, descriptions, buttons, navigation, labels and sample copy. This restriction is for **displayed words**, not valid source code, URLs, APIs, command-line flags, database identifiers, standard protocol names, or the underlying Markdown handoff. Use natural, straightforward language. Protocol terms such as `WiFi` can be chosen in visible copy to avoid dash punctuation. Do not distort actual machine outputs, network addresses or technical values just to satisfy a copy-style rule.

Do not show anything resembling:

- “Academic Build V2.4”, “Engine Active”, “Engineering Diagnostics”, “Node Active”, “Strict Local Isolation”, “Server Region US Central”, “Graph Nodes 145”, “Engine Latency 11ms”, “Local DB Ready”, “RFC backed deterministic pipeline”, “Zero hallucination”.
- Fake health percentages, timestamps, connection quality, incidents, packet values, or backend states.
- Design-preview control tabs labelled “Question State / Loading State / Error State / Cancel Dialog” as real app navigation.

### 3.5 Credits

At the **bottom of landing page footer**, tastefully and equally credit exactly:

**Made by**  
**Abdullah Nawaz**  
**Zain Ul Aabdeen**  
**Syed Shujah Ali Kazmi**  
**National University of Sciences & Technology (NUST)**

No invented job titles. Credits are not a massive promotional section. Auth screens should **not** show meaningless additional footer slogans.

---

## 4. Stitch design source and implementation tools

**Stitch project referenced during design:** <https://stitch.google.com/projects/1270706740339360827>  
A user-provided screen reference was `projects/1270706740339360827/screens/007cb42a040941c3b619434ac2d3bf22`, but do not assume this single screen ID represents all the latest designs.

Actual workflow:

1. **Google Stitch:** User has already iteratively designed and reviewed the screens. Do not regenerate all screens from scratch.
2. **Antigravity + connected Stitch MCP:** Primary frontend implementation owner. Inspect exposed MCP capabilities, retrieve actual current approved screens/code/assets when supported. If no direct export is possible, use approved screenshots and design requirements; don't claim tools can do what wasn't verified.
3. **Codex:** Primary backend implementation owner: FastAPI, database, rules/knowledge base, network tools, report-related APIs as needed, automated tests and integration support.
4. **Integration:** Shared agreed contracts. Do not have agents simultaneously overwrite the same files. Treat this `.md` as authority for function/scope, actual approved Stitch screens as authority for visual composition.
5. **QA:** Verify each route/control, real-data binding, safe network diagnostics, forms, guest flow, authentication isolation, responsive behaviors and no-dead-UI policy.

**Build order:** Establish API/response contracts and project skeleton, implement backend core and frontend shell, connect flows vertically, add reports/history, add authentication, then QA. Can parallelize independent tasks, but avoid code ownership conflicts.

---

## 5. Complete application routes and screen contracts

**Application navigation sidebar must contain exactly:**

- Dashboard
- Troubleshoot
- Network Tools
- History

No Knowledge Base, Reports, Settings, Map, Logs, or extra navigation items. A header account control can show Sign In for guests and an account menu with Logout when authenticated. Keep the NETHELP wordmark consistent.

Suggested route plan (paths are implementation choices, not user-facing visible labels):

| Route | Screen | Access |
|---|---|---|
| `/` | Landing | Public |
| `/app` | Dashboard | Guest or signed in |
| `/app/troubleshoot` | Select problem | Guest or signed in |
| `/app/troubleshoot/session/:id` | Active question flow | Appropriate session owner |
| `/app/troubleshoot/results/:id` | Diagnosis, steps, feedback | Appropriate session owner |
| `/app/tools` | Ping, DNS, TCP tabs | Guest or signed in |
| `/app/history` | Search and filter session history | Guest or signed in |
| `/app/history/:id` | Saved session details | Appropriate session owner |
| `/login` | Sign in | Public |
| `/register` | Registration | Public |

No unnecessary routes for decorative UI. Use React Router or an equivalent simple routing solution.

### 5.1 Landing page (approved)

**Keep it short:** approx. 1.5–2 desktop screen heights if comfortably achievable; naturally longer on mobile.

1. Header: NETHELP wordmark, meaningful navigation, sign-in entry if appropriate, direct Start Troubleshooting action.
2. Hero: headline **“Understand your network. Fix what matters.”** supporting text: **“Having trouble with your connection? NETHELP helps you identify problems, check your network, and find clear solutions.”** Buttons **Start Troubleshooting** (opens `/app/troubleshoot`) and **Explore Network Tools** (opens `/app/tools`).
3. Compact three-feature overview: Guided Troubleshooting, Network Tools, Clear Solutions.
4. Compact final CTA: **“Get back online.”** button Start Troubleshooting.
5. Footer: branding, simple purpose, exact team credits and NUST.

**Do not put** dashboard preview, pretend connection status, terminal samples, fake DNS/ping/TCP numbers, long methodology, separate How It Works section, persistent app bottom navigation, or fake statistics on landing. Approved small layouts and spacing take priority over earlier exploratory screenshots.

### 5.2 Dashboard (approved with explicit cleanup)

- Heading **Dashboard**, clean header/account control.
- Three **real** data summaries: Total Sessions, Resolved, Unresolved. Zero and/or empty states if none.
- Three real tool shortcuts: Ping Test, DNS Lookup, TCP Port Checker, each opens correct tab of `/app/tools`.
- Recent Sessions list/table with problem, date, result/status, and **View Details** action for a real saved session.
- No article shortcuts (Knowledge Base page was deleted).
- No “Having trouble? Start Troubleshooting” banner; sidebar Troubleshoot covers that action.
- No Network Health & Workspace heading, faux engineering system metrics, or telemetry statuses.

Actions: sidebar navigation; tool shortcuts; View Details; header account control. No unnecessary duplicate buttons.

### 5.3 Problem selection (approved with cleanup)

- Heading **Troubleshoot** and concise line **“Select the network problem you're experiencing.”**
- Ten supported categories shown in a legible responsive grid.
- Each card has a relevant simple icon, category name and one short human-readable description.
- **The entire card** is clickable and immediately starts the corresponding adaptive flow. Do not add “Start Diagnostic Tree” buttons within cards.
- No engine state banners, OSI boasts, invented tree node counts, layer micro-labels, or fake verification counts.

### 5.4 Active troubleshooting question (approved with cleanup)

- Heading **Troubleshoot**, selected problem, **Question 1** (or actual ordinal).
- One question at a time and answer choices as full-width clickable controls.
- Example question: **“Can other devices access the internet using the same WiFi?”** Choices **Yes**, **No**, **Not sure**.
- On selecting an answer, save/submit it and retrieve next question or terminal diagnosis. **No separate Submit or Continue button**.
- **Back:** returns to previous question, allows change; backend must invalidate/recompute downstream answers on changed branch. Disabled on first question.
- **Cancel:** opens confirmation with **Keep Troubleshooting** and **Cancel Session**, then returns to problem selection on confirm.
- **Loading next question:** simple spinner and **“Loading next question...”**; disable repeated answers while pending.
- **Request error:** concise error, **Retry** repeats failed request without duplicating an answer.
- Progress label may show question ordinal; do not invent percentages or step totals for variable-length trees.
- No session tokens, incident IDs, stage labels, design-state toggle tabs, help text under each answer, or invented networking facts.

### 5.5 Diagnosis Results (approved with cleanup)

- Page title **Diagnosis Results** or contextual **Troubleshoot** header consistent with approved design.
- Visible likely diagnosis name (e.g., **DNS Configuration Issue**) and simple user-friendly explanation.
- **Why this result?** Actual facts derived from recorded answers and matched rule; do not claim tests ran unless they actually did.
- **Suggested Solutions:** numbered solution steps from backend knowledge base, with concise instructions.
- **Did this solve your problem?** Buttons **Yes, it worked** and **No, still having issues**.
  - Yes: persist resolved status and show confirmation.
  - No: save unresolved feedback; offer continuation only if a **real defined** next troubleshooting path exists; otherwise explain limitations. Do not automatically claim resolution.
- **Download Report:** actual PDF populated from saved session snapshot.
- **Back to Dashboard:** valid navigation.
- No badges such as Evaluation Summary / Verification / Step By Step Guidance / Likely Problem when redundant; no confidence scores or invented measurements.

### 5.6 Network Tools (approved with cleanup)

Single `/app/tools` screen with **three functional tabs** and one tool visible at a time.

**Common disclaimer shown once:** “Tests run from the NETHELP server, not directly from your device.” This accuracy notice is required and useful. Don't add a “server region” or “telemetry active” label.

**Ping Test**
- Host or IP Address input, **Run Ping Test** button.
- After a test show: destination, reachability, packets sent, received, loss %, minimum/average/maximum RTT **when valid and available**.
- Error/timeout states must avoid fake numbers. Some OS implementations cannot provide every metric under every condition; show “Unavailable” rather than fabricate.

**DNS Lookup**
- Domain input, **Look Up DNS** button.
- After a test show queried domain, resolved IPv4 addresses, IPv6 addresses if present, lookup status. No recursive tracing, MX, CNAME, WHOIS, etc.

**TCP Port Checker**
- Host or IP Address, numeric Port, **Check Port** button.
- Result: host/port, status (**Connected**, **Connection Refused**, **Timed Out**, **Unable to Check**) and brief explanation. Never equate timeout with definitely closed; could be filtered/unreachable.

All tools: input validation; actual server-side API call; loading/disabling duplicate submissions; error state; results visible only after a real request; rerun by changing inputs and pressing the same action. No separate “New Test” button. Stitch mockup data is illustrative only and must not ship as real results.

### 5.7 History (approved with cleanup)

- Heading **History**.
- Search by problem/diagnosis, and status filter **All / Resolved / Unresolved**.
- Table on desktop, reflow to sensible stacked entries on mobile.
- Columns **Problem / Date / Diagnosis / Status / Action**.
- Per row **View Details**, opening correct saved session.
- Empty state **“No troubleshooting sessions yet.”** Supporting line **“Your previous troubleshooting sessions will appear here.”** No gratuitous CTA.
- Loading, error and session-availability states. No fake seeded records in production.
- Authenticated history is server scoped to account; guest history is stored locally on that device.

### 5.8 Session Details (approved with cleanup)

- Heading **Session Details**.
- Exactly one **Back to History** action.
- Actual selected problem, date, original likely diagnosis, saved resolution status.
- **Your Answers:** original question/answer snapshot.
- **Why This Result?** original rule explanation.
- **Suggested Solutions:** original numbered steps.
- **Download Report:** report based on this immutable session snapshot with current recorded feedback.
- No “record 08429”, engine info, gateway/telemetry footer, invented status. **Resolved** only if user explicitly confirmed it.

### 5.9 Authentication (approved with minor cleanup)

**Register:** NETHELP wordmark, heading **Create your account**, concise saved-history copy, fields Full Name / Email Address / Password / Confirm Password; **Create Account**, link to **Sign In**, password visibility controls.  
**Login:** wordmark, heading **Welcome back**, fields Email Address / Password; **Sign In**, link **Create an Account**, password visibility control.  
**Both:** exactly one **Continue as Guest** link (top right), which opens dashboard. Logo returns landing. No internal sidebar on auth screens.

Validation for fields, mismatched passwords, invalid email, duplicate registration, incorrect credentials, network failure and submission pending. Never reveal sensitive login account-existence detail. No Forgot Password, Remember Me, social login, email verification or extra forms in the approved version.

Remove bottom slogan “NETHELP Diagnostic Network System”; improve small text legibility. The header account icon in app opens Login for a guest or an account menu/Logout for signed-in user; do not create Profile/Settings pages just to support a menu.

---

## 6. UI interaction contract: no dead controls

| UI control | Real action / ownership |
|---|---|
| Landing Start Troubleshooting | Navigate to problem selection |
| Landing Explore Network Tools | Navigate to tools |
| Sidebar Dashboard, Troubleshoot, Network Tools, History | Navigate to real routes |
| Sidebar collapse/mobile drawer | Local frontend state, accessible keyboard/touch behavior |
| Account icon | Guest: Login; signed-in: functional Logout action |
| Problem card | Create/start session for selected category |
| Answer option | Submit answer and retrieve next node |
| Back in wizard | Restore previous node and edit branch |
| Cancel and confirmation | Cancel current draft session and navigate back |
| Retry after question error | Retry same failed request idempotently |
| Yes, it worked / No, still having issues | Persist actual outcome, show appropriate next step |
| PDF download | Generate actual report of stored result |
| Ping/DNS/TCP tabs | Switch real tool UI |
| Run Ping / Look Up DNS / Check Port | Validate then call matching backend diagnostic |
| History search/filter | Filter available session records |
| View Details / Back to History | Navigate to selected record / list |
| Login/Register links | Navigate between auth routes |
| Create Account/Sign In | Call auth API and handle success/error |
| Show/Hide Password | Toggle input visibility |
| Continue as Guest | Open guest dashboard |

**Rule:** If a control is not in the approved contract, remove it or request explicit approval before adding it. Do not silently implement extras because a Stitch draft included them. Not every interaction needs an API; tabs, dialogs, navigation, password visibility and filters can be frontend logic.

---

## 7. Technical architecture (recommended, not an existing deployed system)

### 7.1 Technology choices

| Layer | Choice |
|---|---|
| Frontend | React + Vite, JavaScript or TypeScript (prefer TypeScript if not adding undue setup complexity) |
| Styling | Tailwind CSS, small centralized design tokens |
| Routing | React Router |
| Backend | Python FastAPI |
| Database | SQLite with SQLAlchemy and migrations or simple controlled schema setup |
| Expert system | Explicit Python decision tree and rule evaluation |
| Knowledge base | Validated JSON files, versioned |
| Diagnostic networking | Python `socket` and safely invoked system ping via `subprocess` |
| Authentication | Secure password hashing and authenticated session token mechanism |
| PDF | Browser PDF generator or backend report generator, chosen for consistent real exported results |
| Tests | Pytest backend, React UI tests, Playwright smoke flows where feasible |

Avoid unnecessary Redis, Docker orchestration, cloud services, paid APIs, heavy animation libraries, or complex state management. Develop locally first. Deployment is not preapproved or guaranteed.

### 7.2 Suggested repository structure

```text
NETHELP/
  frontend/
    src/
      app/
      components/
      pages/
      features/
        troubleshooting/
        diagnostics/
        history/
        auth/
      api/
      styles/
    package.json
  backend/
    app/
      main.py
      api/
      core/
      models/
      schemas/
      services/
        inference_engine.py
        network_tools.py
        reports.py
      knowledge_base/
        problems.json
        trees.json
        diagnoses.json
      db/
    tests/
    requirements.txt
  docs/
    UI_ACTION_CONTRACT.md
    API_CONTRACT.md
    QA_CHECKLIST.md
  README.md
  .env.example
  .gitignore
```

Adapt to existing repo contents rather than destroying work. Never commit real secrets or local SQLite files with private user data.

### 7.3 API contract proposal

Implement endpoint names consistently, or document changes before frontend and backend independently build.

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/problems` | GET | Return ten supported problem categories |
| `/api/sessions` | POST | Start a troubleshooting session |
| `/api/sessions/{id}/current` | GET | Retrieve current question or diagnosis |
| `/api/sessions/{id}/answers` | POST | Submit answer idempotently; return next node or diagnosis |
| `/api/sessions/{id}/back` | POST | Return to prior node and trim invalid downstream answers (if using server-side state) |
| `/api/sessions/{id}/cancel` | POST | Cancel/delete draft; clear appropriate session state |
| `/api/sessions/{id}/feedback` | POST | Record resolved or unresolved feedback |
| `/api/sessions` | GET | Auth user scoped saved sessions (guest handled locally or via scoped ephemeral ID) |
| `/api/sessions/{id}` | GET | Session details with authorization |
| `/api/sessions/{id}/report` | GET | PDF report (if backend generation chosen) |
| `/api/tools/ping` | POST | Restricted server-side Ping |
| `/api/tools/dns` | POST | Restricted DNS lookup |
| `/api/tools/tcp` | POST | Restricted TCP connection check |
| `/api/auth/register` | POST | Register |
| `/api/auth/login` | POST | Login |
| `/api/auth/me` | GET | Current authenticated user |
| `/api/auth/logout` | POST | Invalidate current auth session when token/session strategy supports it |

The above are **proposed contracts**, not preexisting APIs. Define typed schemas and error formats at the beginning of development. Do not add endpoints without feature purpose.

**Suggested next-node response:** `session_id`, `problem_id`, `status` (`question` / `diagnosed` / `inconclusive` / `cancelled`), and either `question` (`id`, `number`, `text`, `options`) or `result` (`diagnosis_id`, `name`, `explanation`, `supporting_answers`, `steps`). Include a stable `knowledge_base_version` in saved snapshots for reproducibility. No fictional confidence scores.

### 7.4 Data model proposal

- **User:** id, name, normalized email unique, password hash, created timestamp.
- **TroubleshootingSession:** ID, owner user ID nullable, problem ID/name, created/updated/completed timestamps, status (draft/diagnosed/cancelled), resolution outcome (pending/resolved/unresolved), knowledge base version, saved result snapshot.
- **RecordedAnswer:** session ID, question ID/text, selected option ID/text, order.
- **Feedback:** session ID, response, timestamp; can also be embedded in session if simpler.
- **DiagnosticTest:** optional recorded test linked to session or user as needed; no invented telemetry or automatic persistence without purpose.
- **Rules/solutions:** versioned JSON data, not necessarily database tables.

**Important:** A diagnosed session is not automatically “Resolved.” User feedback determines resolved/unresolved; unconfirmed sessions remain Pending. Dashboard’s Unresolved metric should use explicit unresolved status, not silently count Pending as unresolved. History filter has only All/Resolved/Unresolved as approved. Pending can appear clearly in All if needed, without creating an unapproved filter.

Guest history: keep sessions stored in local browser storage on that device, with a documented lifecycle and privacy limitation. A practical approach is to keep guest session flow and history on the frontend with backend question evaluation via requests, retaining guest snapshots locally, or use short-lived opaque session IDs scoped by secure guest session credentials. Whichever approach is selected, **never expose arbitrary guests' sessions via a guessable ID**, and never leak other users' records. On login, do not silently merge guest history with account data; leave separate unless a future explicit migration feature is approved.

### 7.5 Rules and knowledge base

- Store the ten named categories in structured data, with stable identifiers.
- Decision-tree node: question, answer choices, branch mappings; terminals point to diagnosis or inconclusive result.
- Central validator ensures: all branches exist, no accidental cycles unless explicitly bounded, no orphan terminal results, no missing solution list, and unique IDs.
- The inference engine owns dynamic branching; frontend renders supplied question and choices.
- For each terminal diagnosis, provide a user-friendly cause, evidence from actually chosen answers, and practical numbered steps. Clearly state uncertainty where appropriate.
- Keep a snapshot of the result/steps and questions in completed sessions so later knowledge-base changes do not rewrite historical records.
- Do not force every issue into one cause; missing information or multiple plausible causes should yield an inconclusive/multiple-cause explanation rather than fabricated certainty.
- Network education is embedded in explanations, such as what DNS, DHCP, gateway, or latency means in that scenario.

### 7.6 Networking diagnostics: security and honesty

**Essential:** The browser does not perform arbitrary raw ICMP ping or traceroute. All three planned tools measure **backend server** reachability to approved destinations. The UI must state this plainly.

- Use an allowlist of permitted diagnostic hostnames/IPs or tightly controlled public-safe destinations, not a public arbitrary scanner. Validate input before DNS resolution and **validate all resolved IPs**, rejecting private, loopback, link-local, multicast, reserved or otherwise nonapproved ranges unless a specific controlled lab target was explicitly configured by a developer. Re-check target at connect time to mitigate DNS rebinding; use IP-aware connection logic where feasible.
- Restrict ports to explicit approved set for TCP checks, e.g., 80 and 443 (possibly 22/53 only if deliberately permitted). Never allow unrestricted 1–65535 scanning.
- Validate hostname/IP syntax and lengths, apply rate limits, conservative timeouts and concurrency caps. Do not use shell interpolation for ping. Prefer fixed argument lists, fixed packet count, bounded process time, platform-aware output parsing; show “Unavailable” where unsupported.
- DNS lookup: use bounded `socket.getaddrinfo` or a similarly standard resolver for basic A/AAAA resolution, not recursive DNS tracing. DNS calls also require destination policy for follow-on network checks.
- TCP results: Connected, Refused, Timed Out, Unable to Check; timeout is ambiguous, not proof of port state.
- In development, tests may be run from local FastAPI; if deployed, results reflect hosting network. Do not claim to know the user's WiFi signal, local gateway, host network interface, ARP tables, DNS settings or ISP path based on backend tests.
- Avoid logging passwords, raw tokens, unnecessary IP addresses, or full sensitive response bodies. Show friendly bounded errors, not stack traces.
- If ICMP capability is unavailable in a hosting environment, honestly report the limitation rather than fabricate a successful ping.

---

## 8. Backend, frontend and auth integration details

### 8.1 Authentication safety

- Hash passwords with a standard slow password hash such as Argon2id or bcrypt; never store cleartext passwords.
- Use a safe authenticated session approach: preferably an HttpOnly/Secure/SameSite cookie or similarly defensible strategy rather than insecure long-lived browser tokens. Design logout to invalidate session when using server-managed sessions.
- Validate registration and login on server; throttle repeated failed login attempts; use generic sign-in errors.
- Authorize every user-scoped session read, mutation and PDF export. Guests and authenticated users must not cross-read data.
- No email sending, verification, recovery, or social provider in scope.
- Demo/test accounts must be clearly test data and not ship with shared real credentials.

### 8.2 Reports

A generated PDF must contain only legitimate stored information: problem category, date, question/answer snapshot, diagnosis, explanation, recommended steps, confirmed feedback outcome. No invented measurements, fake confidence numbers or test results not actually run. If the PDF contains a network test, use only saved actual results and label that test's server perspective.

### 8.3 UI state requirements

- Each async action has idle/loading/success/error and sensible empty behavior.
- Prevent duplicate submits (answer, feedback, diagnostic test, login).
- A failed request never silently advances or shows fake success.
- Back after branching must recompute and discard downstream data that no longer fits.
- Confirmation on cancellation; focus and keyboard semantics must work.
- Missing/deleted/unauthorized session details show clear error state, not another user's data.
- No fake seed rows in production. Dev fixtures explicitly marked and excluded from production data paths.

---

## 9. Development phases with acceptance criteria

### Phase 0: Inspect and align

- Read this plan, inspect repository, check available Stitch MCP actions in Antigravity, locate latest approved screen files, and check relevant Unslop/design research resources if available.
- Establish a shared API contract (`docs/API_CONTRACT.md`) and UI action ledger (`docs/UI_ACTION_CONTRACT.md`).
- Write exact environment setup steps, decide simple report generation strategy, guest session strategy, authentication session strategy, and backend test constraints.
- **Do not start by generating extra features or recreating approved designs.**

### Phase 1: Foundation

- Create Vite/React/Tailwind frontend, FastAPI app, SQLite persistence and migrations/schema initialization.
- Implement base design tokens, shared layout/sidebar, route placeholders matching approved screens, standardized API client and error handling.
- Acceptance: frontend and backend run locally with documented commands; all routes resolve without dead navigation; no mock stats presented as real.

### Phase 2: Knowledge base and reasoning engine

- Define validated data for ten categories, tree nodes, diagnoses, suggested steps, educational explanations.
- Implement backend session start, answer progression, back, cancel and terminal result.
- Test all reachable branches, uncertainty answers, changed-answer path recomputation, no arbitrary assumptions.
- Acceptance: end-to-end rule-engine API scenarios pass without frontend hardcoding diagnoses.

### Phase 3: Main frontend workflows

- Implement approved Landing, Dashboard, Problem Selection, Active Question, Diagnosis Results screens using Stitch MCP exports/screens.
- Connect to real rule API. Include feedback persist and result explanation.
- Acceptance: a guest completes real decision flow, marks outcome, sees actual data; no dead buttons.

### Phase 4: Network tools

- Implement restricted ping, DNS and TCP endpoints and matching UI tabs, validation and result/error states.
- Acceptance: real bounded tests, accurate server-side disclaimer, no arbitrary SSRF/port-scanning path, no invented metrics.

### Phase 5: History and reporting

- Complete guest history, signed-in history APIs/data scoping (as auth permits), History, Session Details, PDF generation and dashboard real counts.
- Acceptance: saved snapshot survives navigation/reload per guest/auth persistence design; report reflects saved original facts; zero-session empty states work.

### Phase 6: Accounts

- Registration, login, logout, account state, protected per-user data and optional guest path.
- Acceptance: guests can use all core tools, authenticated users see only own sessions, another user's ID is denied; no extra account functionality.

### Phase 7: Cleanup, verification, handoff

- Apply approved Unslop standards only as visual QA/refinement. Remove residual Stitch preview widgets, fake metadata, redundant buttons, jargon and visibly displayed hyphen/dash punctuation.
- Run responsive, accessibility, interaction, error, backend safety, authorization, report and regression tests.
- Acceptance: all agreed routes and controls work; explicit remaining limitations recorded; README includes install, start, sample test flow and architecture explanations suitable for a CN viva.

**Suggested demonstration:** A user selects “Connected to WiFi but no internet,” answers questions, gets an evidence-grounded plausible diagnosis, reviews steps, records outcome, views session history and downloads report; separately runs approved Ping, DNS and TCP checks with accurate server-side scope notice.

---

## 10. QA checklist / release gate

### Functional

- [ ] Each of ten categories opens its own correct adaptive decision tree.
- [ ] All question choices lead to valid next node or grounded terminal result.
- [ ] Back, branch edits, cancel confirmation, retry and loading work.
- [ ] Diagnoses cite actual recorded answers, not invented data.
- [ ] Feedback controls record real outcome; Pending is not mislabeled Resolved.
- [ ] Dashboard totals/recent rows derive from saved real sessions.
- [ ] Ping, DNS and TCP buttons call real validated backend endpoints.
- [ ] History search/filter/detail uses correct account/guest records.
- [ ] PDF download is a valid readable report of that exact session.
- [ ] Guest, Register, Sign In, Logout and password visibility behave as specified.
- [ ] All navigation and UI controls have defined working actions; none are dead.
- [ ] No separate Knowledge Base/Reports/Settings pages or sidebar items.

### Security/accuracy

- [ ] No unrestricted diagnostic targets, TCP port scanner or shell injection.
- [ ] Resolve and validate destinations safely; revalidate at connection time where possible.
- [ ] Bounded test timeouts, rate limits, output sanitization and sensible failures.
- [ ] Server-side diagnostic origin is stated.
- [ ] No claims to measure visitor device networking from remote server results.
- [ ] User data access, mutation and reports are scoped and authorized.
- [ ] Secure password hashing and defensible session handling.
- [ ] No secrets or private user data committed.

### Design / research-inspired QA

Use the research ZIP's principled checklist as guidance: approved direction, real content and rights, responsive reflow, mobile touch targets, keyboard/focus, contrast/semantics, reduced motion, loading/error states, controlled performance tests, browser and device coverage. Don't claim a PASS if untested. Avoid silent screenshot baseline updates. No P0/P1 issues. Do not install heavy motion dependencies merely because examples used them.

- [ ] Approved palette and screenshots respected.
- [ ] White and charcoal dominate, olive is subtle.
- [ ] Landing is short; no mock diagnostic dashboard.
- [ ] Internal views are practical and professional.
- [ ] Readable normal-sized UI text; no unnecessary technical micro-labels.
- [ ] No visible hyphens or dash characters in authored UI text.
- [ ] No fake status, metrics, version, server region, system daemons or engine labels.
- [ ] Responsive desktop, mobile and intermediate widths; no overflow.
- [ ] Keyboard navigation and visible focus; accessible inputs/errors/dialogs.
- [ ] Reduced motion and appropriate loading/error/empty states.
- [ ] All interactive elements verified by tests and manual walkthrough.

---

## 11. Decisions settled versus implementation choices

### Firm user decisions

- CN project, not AI course; rule-based questions and networking diagnostic focus.
- Selected core, add-ons and optional basic accounts listed above.
- No separate Knowledge Base page; backend knowledge base remains.
- No extraneous UI or status filler, no redundant controls, no unimplemented features.
- No hyphens/dashes in displayed interface copy.
- Palette white/dark greys with only slight olive.
- Short landing page, professional internal app.
- Team credits exact names and NUST in footer.
- Approved Stitch designs; Antigravity handles frontend via connected Stitch MCP; Codex primarily backend.
- This prep chat is **not** where the product was to be coded; implement using a fresh development conversation.

### Allowed routine implementation choices

- TypeScript vs JavaScript, precise routing library, schema migration tooling.
- PDF renderer choice; precise data structures.
- Auth session mechanism within security requirements.
- Guest storage lifecycle and method, with strict privacy.
- Restricted diagnostic host/port policy in local test environment.
- Responsive breakpoints, exact font sizes, minor layout polishing aligned to Stitch.

**Ask for approval only if these choices would change promised functionality, require extra services/permissions, or materially alter approved UX.** Do not stop for every routine code decision.

---

## 12. New development chat kickoff instruction

Copy this document into the fresh chat, or upload it and send:

> We are implementing NETHELP for our NUST Computer Networks course. Read the attached `NETHELP_MASTER_PLAN.md` completely and treat it as the approved single source of truth. The UI is already designed in Google Stitch and its MCP is connected to Antigravity. Use Antigravity to implement the approved Stitch frontend and Codex for FastAPI, SQLite, rule engine, diagnostics, API integration and tests, respecting file ownership. First inspect the repo, verify available Stitch MCP operations, summarize the implementation phases and API contracts, then begin Phase 0/1. Do not add features or UI filler. Every visible control must function. Preserve the white and dark grey palette with extremely subtle olive green; no hyphens or dash characters in authored visible interface text. Do not claim mock data is real. Work incrementally and test completed slices.

### Source design/reference links

- Existing Stitch project: <https://stitch.google.com/projects/1270706740339360827>
- Unslop methodology: <https://github.com/heydamir/unslop>
- General frontend design reference (user-provided, if available in new chat): `Front end creative research.zip`

**End of master plan.**
