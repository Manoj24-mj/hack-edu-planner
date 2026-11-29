# PATHORA — AI Career Navigator

> **Your potential. A clearer path.**  
> Transform a student's academic background, technical skills, career interests, and available study hours into an actionable skill-gap audit, calibrated weekly roadmap, daily mission blocks, and portfolio project plan.

![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![React 18](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=0F172A)
![Express 4](https://img.shields.io/badge/Express-4.21-0F172A?logo=express&logoColor=white)
![MongoDB Driver 6](https://img.shields.io/badge/MongoDB-Driver%206.12-47A248?logo=mongodb&logoColor=white)
![AI Gemini 2.0 Flash](https://img.shields.io/badge/AI-Gemini%202.0%20%2B%20Adaptive%20Fallback-2563EB)
![License MIT](https://img.shields.io/badge/License-MIT-stone)

---

## Deployment & Demo Links (Fill After Hosting Setup)

| Resource | Status / Action Needed |
| --- | --- |
| **Live Production URL** | `[Add your deployed Render URL here — see docs/DEPLOYMENT.md]` |
| **Demo Video Walkthrough** | `[Add walkthrough link here — local verification screenshots included below]` |
| **Built-in Interactive Demo** | Click **Open Demo Workspace → Launch Demo** on `/` or `/app/dashboard` (`POST /api/auth/demo-login`) |

---

## Problem & Solution

**The Problem:** Computer science students and aspiring engineers regularly stall not from lack of effort, but from career ambiguity — unsure which specialization aligns with their background, which prerequisites they actually lack, how much time realistic mastery requires alongside coursework, and which projects genuinely demonstrate engineering depth.

**The Solution:** **PATHORA AI** replaces scattered playlists with a coherent, student-paced operating system:
1. Captures education, branch, interests, current skill proficiencies, career uncertainty (`"I'm not sure yet"`), and weekly free hours via a **5-step Onboarding Wizard**.
2. Benchmarks profiles against **10 engineering career trajectories** with side-by-side role comparisons (`Career Discovery`).
3. Audits every skill cleanly into **Strong**, **Developing**, or **Missing** tiers with a computed **Readiness Score** (`Skill Gap Analysis`).
4. Generates multi-phase **Weekly Learning Roadmaps** (`Roadmap`) and **Today's AI Missions** (`Today's Mission`) calibrated strictly to declared study hours.
5. Connects skills directly to portfolio **Project Blueprints** tracked from `Planned` → `In-Progress` → `Completed`, computing **zero-fabrication progress analytics** solely from verified user activity.
6. Provides a **Context-Aware AI Career Mentor** (`Gemini 2.0 Flash` when `GEMINI_API_KEY` is configured, seamlessly backed by an offline **Adaptive Career Engine** fallback).

---

## Verified Visual Walkthrough

Captured directly from running the production build (`client/dist/` served via Express on Node.js) in headless Microsoft Edge at `1440×900`:

### 1. Editorial Landing Page & Interactive Trajectory Preview
![PATHORA Landing Page](docs/screenshots/01-landing.png)

### 2. Student Career Overview Dashboard
![PATHORA Overview Dashboard](docs/screenshots/02-dashboard.png)

### 3. Skill Gap Diagnostics & Competency Visualization
![PATHORA Skill Gap Analysis](docs/screenshots/03-skill-gap.png)

### 4. Weekly Personalized Roadmap & Task Checklists
![PATHORA Personalized Roadmap](docs/screenshots/04-roadmap.png)

### 5. Context-Aware AI Career Mentor
![PATHORA AI Career Mentor](docs/screenshots/05-mentor.png)

### 6. FAQ & Public Information Pages (`/about`, `/faq`, `/contact`, `/privacy`, `/terms`, `/ai-disclaimer`)
![PATHORA FAQ Center](docs/screenshots/06-faq.png)

---

## System Architecture & Workflows

Detailed architectural notes also live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### 1. System Architecture Diagram

```mermaid
flowchart LR
  Browser["Browser SPA (React 18 + Tailwind + Lucide)"]
  Router["HTML5 History Router (Public & /app/*)"]
  ApiClient["Fetch API Client (Bearer JWT)"]

  subgraph ExpressServer["Node.js + Express Backend"]
    Security["Security Headers & NoSQL/Proto Sanitizer"]
    RateLimit["Sliding-Window Rate Limiters (Auth / AI / Contact / API)"]
    AuthMW["JWT Auth Middleware (HS256)"]
    Routes["REST Routes (auth, profile, career, roadmap, mission, projects, chat, progress, contact)"]
    AIService["AI Orchestrator Service (15s AbortController Timeout)"]
    Storage["Unified Storage Adapter"]
  end

  subgraph ExternalServices["AI & Data Persistence"]
    Gemini["Google Gemini 2.0 Flash API (Optional via x-goog-api-key)"]
    Fallback["Adaptive Career Engine (Local 10-Track Rubric)"]
    MongoDB["MongoDB Atlas (Official mongodb v6 Driver + Indexes)"]
    FileStore["Local JSON FileStore (Dev / Explicit Demo Mode Only)"]
  end

  Browser --> Router
  Router --> ApiClient
  ApiClient --> Security
  Security --> RateLimit
  RateLimit --> AuthMW
  AuthMW --> Routes
  Routes --> AIService
  Routes --> Storage
  AIService -->|GEMINI_API_KEY present| Gemini
  AIService -->|No key or timeout/error| Fallback
  Storage -->|Production MONGODB_URI| MongoDB
  Storage -->|Local Dev / Demo| FileStore
```

### 2. User Journey Workflow

```mermaid
flowchart TD
  Landing["Public Landing Page (/) & Info Pages"] --> AuthChoice{"Sign In, Register, or Demo Login"}
  AuthChoice -->|New User| Onboarding["5-Step Onboarding Wizard"]
  AuthChoice -->|Demo / Returning User| WorkspaceGate["Authenticated Workspace (/app/dashboard)"]

  Onboarding --> UnsureCheck{"Target Career Known?"}
  UnsureCheck -->|No: Exploring Options| Discovery["Career Discovery & Side-by-Side Comparison"]
  Discovery --> SelectCareer["Select Target Specialization"]
  SelectCareer --> SkillGap["Skill Gap Analysis (Strong / Developing / Missing)"]
  UnsureCheck -->|Yes| SkillGap

  SkillGap --> Roadmap["Weekly Personalized Roadmap"]
  Roadmap --> ToggleTask["Toggle Tasks -> Real Activity Log"]
  Roadmap --> DailyMission["Today's AI Mission Generator"]
  Roadmap --> Projects["Portfolio Project Blueprints (Planned / In-Progress / Completed)"]
  ToggleTask --> Analytics["Progress Analytics & Real Streaks"]
  Projects --> Analytics
  Analytics --> Mentor["Context-Aware AI Career Mentor"]
```

### 3. AI Processing & Fallback Pipeline

```mermaid
sequenceDiagram
  autonumber
  participant Client as React Client UI
  participant Express as Express Route + Auth + RateLimit
  participant Store as Storage Adapter (MongoDB / FileStore)
  participant AI as aiService.js
  participant Gemini as Google Gemini 2.0 Flash

  Client->>Express: POST /api/chat/send (JWT + message)
  Express->>Express: Verify HS256 JWT, sanitize body, check aiLimiter
  Express->>Store: Fetch user, profile, roadmap, savedProjects, streak
  Store-->>Express: Scoped user context
  Express->>Store: Persist user message (chats collection)
  Express->>AI: getMentorResponse(userContext)

  alt GEMINI_API_KEY configured
    AI->>Gemini: HTTPS POST with x-goog-api-key header (15s timeout)
    alt 200 OK & valid response
      Gemini-->>AI: Contextual coaching text
    else Network error, timeout, or non-200
      AI->>AI: Fallback to local context-aware response builder
    end
  else Demo / Offline Mode
    AI->>AI: Deterministic Adaptive Engine reply using skill gap & projects
  end

  AI-->>Express: Structured reply + isDemoMode flag
  Express->>Store: Persist assistant message (chats collection)
  Express-->>Client: 200 JSON (userMessage, assistantMessage)
```

### 4. Production Deployment Architecture

```mermaid
flowchart TD
  ClientUser["Student / Judge Browser (HTTPS)"] --> RenderEdge["Render TLS & Reverse Proxy"]
  RenderEdge --> WebService["Render Single Web Service (Express 4 + Compiled client/dist)"]
  WebService --> StaticSPA["Serves client/dist (index.html, app.js, robots.txt, sitemap.xml)"]
  WebService --> ApiLayer["Serves /api/* Endpoints + /api/health"]
  ApiLayer --> EnvSecrets["Render Env Vars (NODE_ENV=production, JWT_SECRET, MONGODB_URI, GEMINI_API_KEY, CLIENT_URL)"]
  ApiLayer -->|TLS Connection Pool| Atlas["MongoDB Atlas Cluster (9 Indexed Collections)"]
  ApiLayer -->|HTTPS x-goog-api-key| GoogleAI["Google Generative Language API"]
```

---

## Technology Stack

| Layer | Technologies Used in Repository | Notes |
| --- | --- | --- |
| **Frontend UI** | React `18.3.1`, `esbuild` `0.25.0`, Tailwind CSS (bundled runtime), Lucide icons | Builds cleanly in <5s via `client/build.mjs` into `client/dist/` |
| **Routing & UX** | Native HTML5 `pushState`/`popstate` router, dynamic `<title>` / `<meta name="robots">` / canonical tags, React `ErrorBoundary` | Indexable public pages (`/` `/about` `/faq` `/contact` legal); `noindex` on `/app/*` and `404` |
| **Backend API** | Node.js `>=20`, Express `4.21.2`, `cors`, `dotenv` | Serves REST `/api/*` and compiled `client/dist/` from one unified origin |
| **Authentication** | `jsonwebtoken` `9.0.2` (`HS256`, 7d expiry), `bcryptjs` `2.4.3` | Password length bounds (`8–128`), centralized secret validation |
| **Persistence** | Official `mongodb` Node driver `6.12.0` + automatic JSON `FileStore` (`dev`/`demo` only) | Fail-fast in production if `MONGODB_URI` is missing unless `ALLOW_EPHEMERAL_DEMO=true` |
| **AI Engine** | Google Gemini 2.0 Flash (`generativelanguage.googleapis.com`) + Adaptive Career Engine | Server-side `x-goog-api-key` header + `15s` `AbortController` timeout |
| **Testing & CI** | Node built-in test runner (`node:test` + `node:assert/strict`), Headless Edge CDP QA, GitHub Actions CI | Zero external heavyweight test dependencies |

---

## Project Directory Structure

```text
hack/
├── .github/
│   ├── ISSUE_TEMPLATE/bug_report.md
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml                 # Automated server tests + client build CI
├── client/
│   ├── build.mjs                        # esbuild bundler + HTML/SEO generator
│   ├── public/                          # robots.txt, sitemap.xml, manifest.json
│   ├── src/
│   │   ├── api.js                       # Central fetch wrapper & JWT helpers
│   │   ├── App.jsx                      # History router, metadata manager, workspace shell
│   │   ├── main.jsx                     # ErrorBoundary entry mount
│   │   ├── components/                  # Navbar, Footer, Sidebar, BrandMark, ErrorBoundary, AiDisclaimerNote, Modals
│   │   └── pages/                       # Landing, 8 Workspace Views, About, Privacy, Terms, AI Disclaimer, FAQ, Contact, 404
│   └── vendor/                          # Vendored Tailwind runtime & Lucide module
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── PRIVACY_POLICY.md
│   ├── TERMS_AND_CONDITIONS.md
│   ├── AI_DISCLAIMER.md
│   └── screenshots/                     # Verified UI captures
├── server/
│   ├── src/
│   │   ├── config/                      # env.js, db.js (MongoDB Atlas + indexes), filestore.js, storage.js
│   │   ├── middleware/                  # auth.js, security.js, rateLimit.js
│   │   ├── routes/                      # auth, profile, career, roadmap, mission, projects, chat, progress, contact
│   │   ├── services/aiService.js        # Gemini 2.0 Flash + 10-track Adaptive Engine
│   │   ├── utils/validators.js          # Explicit field whitelisting & input bounds
│   │   └── server.js                    # Express app factory, static serving, /api/health, graceful shutdown
│   └── tests/api.test.mjs               # Isolated backend API & security isolation suite
├── .env.example & server/.env.example
├── CONTRIBUTING.md
├── Dockerfile
├── LICENSE
├── render.yaml                          # Render Blueprint (single unified Node web service)
└── SECURITY.md
```

---

## REST API Reference

All `/api/*` routes are rate-limited globally (`apiLimiter`: `300 req / 15m`), sanitize `$`-prefixed / prototype keys, and return JSON errors (including explicit JSON `404` on unknown `/api/*` paths).

| Method & Path | Auth | Extra Limiter | Purpose |
| --- | --- | --- | --- |
| `GET /api/health` | Public | — | Reports `status`, `storageMode` (`mongodb` \| `filestore`), `isLiveAI`, `aiMode`, `environment` |
| `POST /api/auth/register` | Public | `authLimiter` | Register user (`name`, valid `email`, `8–128` char password), returns `HS256` JWT |
| `POST /api/auth/login` | Public | `authLimiter` | Authenticate existing user via bcrypt check, returns JWT |
| `POST /api/auth/demo-login` | Public | `authLimiter` | Creates/loads isolated demo student profile (`Alex Chen`) |
| `GET /api/auth/me` | JWT | — | Returns authenticated `{ id, name, email }` |
| `GET /api/profile` | JWT | — | Fetches user profile, onboarding completion flag, computed readiness, and workspace stats |
| `POST /api/profile/onboarding` | JWT | — | Saves 5-step onboarding profile (`targetCareer` or `isCareerUnsure`) & clears stale daily mission |
| `PUT /api/profile` | JWT | — | Whitelisted partial profile update |
| `GET /api/career/recommendations` | JWT | `aiLimiter` | Generates matched roles across the 10 tech tracks with match rationales |
| `POST /api/career/skill-gap` | JWT | `aiLimiter` | Evaluates declared skills vs. track rubric into `strong`, `developing`, `missing` |
| `POST /api/career/select` | JWT | — | Sets active `targetCareer` and resets today's mission |
| `GET /api/roadmap` | JWT | — | Fetches roadmap (auto-generates once a concrete career is selected) |
| `POST /api/roadmap/generate` | JWT | `aiLimiter` | Rebuilds weekly phases calibrated to clamped `weeklyHours` & `desiredTimeline` |
| `POST /api/roadmap/task/:taskId/toggle` | JWT | — | Toggles task completion, updates completion %, and logs real `activityLogs` minutes |
| `GET /api/mission/today` | JWT | — | Fetches or initializes today's 3 time-budgeted daily tasks |
| `POST /api/mission/generate` | JWT | `aiLimiter` | Rebuilds daily mission for clamped `dailyHours` |
| `POST /api/mission/task/:taskId/toggle` | JWT | — | Toggles daily mission task and updates streak/minutes telemetry |
| `GET /api/projects/recommendations` | JWT | `aiLimiter` | Recommends beginner/intermediate/advanced portfolio project blueprints |
| `GET /api/projects/saved` | JWT | — | Lists user's saved project tracker items |
| `POST /api/projects/save` | JWT | — | Whitelists and saves a project to user's portfolio plan |
| `PATCH /api/projects/saved/:projectId` | JWT | — | Updates status (`Planned` \| `In-Progress` \| `Completed`) cleanly |
| `DELETE /api/projects/saved/:projectId` | JWT | — | Removes saved project owned by authenticated user |
| `GET /api/progress/summary` | JWT | — | Aggregates genuine logged hours, consecutive streak, upcoming milestones, and 7-day telemetry |
| `GET /api/chat/history` | JWT | — | Retrieves user's chronological mentor conversation |
| `POST /api/chat/send` | JWT | `aiLimiter` | Persists message (`<= 2000` chars) and invokes Gemini / Adaptive Mentor with full workspace context |
| `POST /api/contact` | Public | `contactLimiter` | Validates & saves contact inquiry (`website` honeypot drops bots silently; no SMTP email sent by default) |

---

## Database Schema & Storage

Both MongoDB Atlas (`server/src/config/db.js`) and FileStore implement identical semantics across 8 collections via `Storage`:

| Collection | Indexes | Core Fields |
| --- | --- | --- |
| `users` | `email` (unique), `id` (unique) | `id`, `name`, `email`, `password` (bcrypt hash), `createdAt` |
| `profiles` | `userId` (unique) | `userId`, `education`, `degree`, `branch`, `semester`, `interests[]`, `skills[]`, `targetCareer`, `isCareerUnsure`, `dailyHours`, `weeklyHours`, `targetTimeline`, `experienceLevel` |
| `roadmaps` | `userId` (unique) | `userId`, `targetCareer`, `progressPercent`, `completedTasksCount`, `totalTasksCount`, `phases[]` |
| `missions` | `(userId, missionDate)` (unique) | `userId`, `missionDate`, `tasks[]`, `totalMinutes`, `completedCount` |
| `savedProjects` | `(userId, id)` (unique) | `userId`, `id`, `name`, `tier`, `status`, `techStack[]`, `coreFeatures[]`, `stepByStepPlan[]` |
| `chats` | `(userId, createdAt)` | `id`, `userId`, `role`, `content`, `isDemoMode`, `createdAt` |
| `activityLogs` | `(userId, timestamp)` | `id`, `userId`, `refId`, `type`, `title`, `date`, `minutes`, `timestamp` |
| `contacts` | `createdAt` | `id`, `name`, `email`, `topic`, `message`, `status`, `emailDispatched`, `createdAt` |

---

## Environment Variables

Copy `.env.example` / `server/.env.example` to `server/.env` for local configuration (never commit `.env` files):

| Variable | Default / Dev Behavior | Production Requirement | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | `development` | Set `production` | Enables strict CORS/fail-fast DB & JWT checks and `HSTS` headers |
| `PORT` | `5000` | Auto-set by Render | Backend HTTP listening port |
| `JWT_SECRET` | Ephemeral random hex generated in dev | **Required** (`>= 32` random chars) | Signs & verifies `HS256` session JWTs |
| `MONGODB_URI` | Uses FileStore when blank | **Required** unless demo flag true | MongoDB Atlas SRV connection string |
| `ALLOW_EPHEMERAL_DEMO` | `false` | Keep `false` (unless stateless demo) | Explicit opt-in to run production without `MONGODB_URI` |
| `GEMINI_API_KEY` | Uses Adaptive Demo Engine | Optional (recommended for live LLM) | Server-only Google Gemini API key (`x-goog-api-key`) |
| `CLIENT_URL` | Allows localhost + `5173` | **Required** for cross-origin / explicit origin | Comma-separated allowed browser origins (`RENDER_EXTERNAL_URL` also accepted) |

---

## Quickstart & Local Verification

```bash
# 1. Install dependencies (server & client)
cd server && npm install --no-audit --no-fund
cd ../client && npm install --no-audit --no-fund
cd ..

# 2. Configure optional local environment
cp server/.env.example server/.env

# 3. Build frontend static bundle into client/dist/
npm run build

# 4. Run automated backend API & security tests
npm test

# 5. Start full-stack server at http://localhost:5000
npm start
```

### Verification Coverage
- **Backend Automated Suite (`cd server && npm test`):** Runs [`server/tests/api.test.mjs`](server/tests/api.test.mjs) against an isolated temporary JSON store checking `/api/health` security headers, JSON 404 on bad API paths, malformed JSON 400 rejection, auth validation, `isCareerUnsure` roadmap guard, skill gap & mission toggling, project status validation, genuine logged progress hours, cross-user data isolation between two registered accounts, honeypot handling, and `contactLimiter` rate limits.
- **Browser QA (Headless Microsoft Edge CDP):** Verified desktop (`1440×900`) and mobile (`390×844`) layouts across `/`, `/about`, `/privacy`, `/terms`, `/ai-disclaimer`, `/faq`, `/contact`, `/unknown-page-404`, auth gate on `/app/roadmap`, interactive contact persistence, FAQ accordion, and all 8 authenticated views (`zero console errors`, `zero uncaught exceptions`, `zero HTTP >= 400 errors`, `zero horizontal overflow`).

---

## Security & Privacy Highlights

- Centralized environment validation + fail-fast guards (`server/src/config/env.js`, `server/src/config/db.js`).
- Per-user data scoping across every authenticated storage call (`Storage.*`).
- Sliding-window rate limiters (`authLimiter`, `aiLimiter`, `contactLimiter`, `apiLimiter`).
- HTTP security headers (`nosniff`, `DENY`, `CSP`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`) and recursive `$`-operator / prototype-pollution sanitization (`server/src/middleware/security.js`).
- See [`SECURITY.md`](SECURITY.md) for full details and [`docs/PRIVACY_POLICY.md`](docs/PRIVACY_POLICY.md) for transparent data disclosures (including honest non-certified status under DPDP Act 2023 principles).

---

## Production Deployment

Ready for one-click Blueprint deployment on Render + MongoDB Atlas using [`render.yaml`](render.yaml) or containerized hosting via [`Dockerfile`](Dockerfile). Step-by-step instructions live in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## Known Limitations & Future Roadmap

- **Contact Form Email Dispatch:** `/api/contact` validates and persists submissions cleanly in MongoDB / FileStore (`contacts` collection), but outbound SMTP/transactional email alerts are not wired by default — reviewers inspect saved records in database storage or extend `contactRoutes.js` with Nodemailer/Resend.
- **Self-Service Account Deletion:** Profile updates and onboarding reconfiguration are available in-app; a dedicated `DELETE /api/profile` endpoint is recommended prior to public commercial launch.
- **In-Memory Rate Limiter:** `server/src/middleware/rateLimit.js` suits single-instance Node deployment (such as Render Web Service); multi-replica horizontal scaling should swap to a Redis store.
- **Legal Template Placeholders:** `[Operator / Organization Name]` and contact placeholders inside [`docs/PRIVACY_POLICY.md`](docs/PRIVACY_POLICY.md), [`docs/TERMS_AND_CONDITIONS.md`](docs/TERMS_AND_CONDITIONS.md), and the client `/privacy` / `/terms` views must be populated by the deploying operator before commercial launch.

---

## Contributing & License

- Contributions welcome — read [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Released under the MIT License — see [`LICENSE`](LICENSE) (update owner copyright line for commercial distribution).
