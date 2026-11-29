# PATHORA — AI Career Navigator

> **Your potential. A clearer path.**  
> An AI-powered career navigation and connected learning ecosystem that turns a student's academic background, technical skills, career goals, and weekly study hours into skill-gap diagnostics, calibrated weekly roadmaps, daily missions, curated multi-platform learning resources, and context-aware mentorship.

![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![React 18](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=0F172A)
![Express 4](https://img.shields.io/badge/Express-4.21-0F172A?logo=express&logoColor=white)
![MongoDB Driver 6](https://img.shields.io/badge/MongoDB-Driver%206.12-47A248?logo=mongodb&logoColor=white)
![AI Gemini 2.0 Flash](https://img.shields.io/badge/AI-Gemini%202.0%20%2B%20Adaptive%20Fallback-2563EB)
![License MIT](https://img.shields.io/badge/License-MIT-stone)

---

## Demonstration Video

- **Watch Full Walkthrough (Google Drive):** [PATHORA AI — Demonstration Video](https://drive.google.com/file/d/10FSH6Fwxn0_fkWiLVBjnPJ8TzvOP04wU/view?usp=sharing)

## Live Deployment

- **Live Application URL:** `[Add your deployed Render URL here — see docs/DEPLOYMENT.md]`
- **Built-in Interactive Demo (No Sign-Up Required):** Click **Open Live Demo Workspace → Launch Demo** on `/` or `/app/dashboard` (`POST /api/auth/demo-login`)

---

## Problem & Solution

**The Problem:** Computer science students and aspiring engineers regularly stall not from lack of effort, but from career ambiguity — unsure which specialization aligns with their background, which prerequisites they actually lack, how much time realistic mastery requires alongside coursework, which tutorials or open-source repositories fit their level, and which projects demonstrate real depth.

**The Solution:** **PATHORA AI** provides a coherent career and learning ecosystem:
1. Opens with a lightweight **"From Confusion to Clarity" SVG signature intro** (`1.85s` first-visit session animation respecting `prefers-reduced-motion`, with instant **Skip Intro**).
2. Captures degree, academic branch, interests, declared skill levels, career uncertainty (`"I'm not sure yet"`), and daily/weekly availability through a **5-step Onboarding Wizard**.
3. Evaluates **10 technology career trajectories** with side-by-side comparisons (`Career Discovery`) and diagnoses **Strong / Developing / Missing** skills with a computed Readiness Score (`Skill Gap Analysis`).
4. Generates multi-phase **Weekly Learning Roadmaps** and **Today's AI Missions** paced strictly to user hours.
5. Connects skills directly to the **Learning Hub** (`/app/learning-hub`) uniting a 10-category official catalog, **AI Topic Research**, **GitHub Repository Discovery**, **YouTube Tutorials/Search Portals**, **Opportunity Finder** (Remotive live remote roles + parameterized job/internship/hackathon/scholarship portals), and one-click **Add to Roadmap** linking.
6. Integrates a **4-Mode AI Career Mentor** (`Career Guidance`, `Learning Assistant`, `Project Assistant`, `Interview Preparation`) powered by Google Gemini 2.0 Flash (`GEMINI_API_KEY`) when configured, with seamless **Adaptive Demo Engine** fallback.
7. Computes **zero-fabrication progress analytics** strictly from completed roadmap tasks, daily mission steps, completed Learning Hub resources, and completed portfolio projects.

---

## Verified Visual Walkthrough

Captured directly from running the compiled production client (`client/dist/`) served by Express on Node.js in headless Microsoft Edge across Desktop (`1440×900`) and Mobile (`390×844`):

### 1. First-Visit Signature Brand Intro ("From Confusion to Clarity")
![PATHORA Signature Intro Animation](docs/screenshots/00-intro-animation.png)

### 2. Redesigned Hero & Trajectory Pipeline (Desktop & Mobile)
![PATHORA Landing Page](docs/screenshots/01-landing.png)
![PATHORA Mobile Landing Page](docs/screenshots/07-landing-mobile.png)

### 3. Unified Editorial Student Overview Dashboard
![PATHORA Overview Dashboard](docs/screenshots/02-dashboard.png)

### 4. Connected Learning Hub & Resource Discovery (Desktop & Mobile)
![PATHORA Learning Hub](docs/screenshots/08-learning-hub.png)
![PATHORA Mobile Learning Hub](docs/screenshots/10-learning-hub-mobile.png)

### 5. Weekly Personalized Roadmap (With Attached Learning Hub Resources)
![PATHORA Personalized Roadmap](docs/screenshots/04-roadmap.png)

### 6. 4-Mode AI Career Mentor & Quick Resource Linking
![PATHORA AI Career Mentor](docs/screenshots/05-mentor.png)

### 7. Connected Services & API Transparency Panel
![PATHORA Integrations Status](docs/screenshots/09-integrations.png)

---

## System Architecture & Workflows

Detailed architecture schemas also live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### 1. System Architecture Diagram

```mermaid
flowchart LR
  Browser["Browser SPA (React 18 + Tailwind + Lucide)"]
  Router["HTML5 History Router (Public & /app/*)"]
  ApiClient["Fetch API Client (Bearer JWT + 401/403 Recovery)"]

  subgraph ExpressServer["Node.js + Express Backend"]
    Security["Security Headers (CSP / HSTS) & NoSQL/Proto Sanitizer"]
    RateLimit["Sliding-Window Limiters (Auth / AI / Discovery / Contact / API)"]
    AuthMW["JWT Auth Middleware (HS256)"]
    Routes["REST Routes (auth, profile, career, roadmap, mission, projects, learning-hub, integrations, chat, progress, contact)"]
    AIService["AI Orchestrator Service (15s AbortController Timeout)"]
    EcoService["Ecosystem Discovery Service (TTL Cache + URL Sanitizer)"]
    Storage["Unified Storage Adapter"]
  end

  subgraph ExternalServices["AI, Discovery & Data Persistence"]
    Gemini["Google Gemini 2.0 Flash API (Optional via x-goog-api-key)"]
    Fallback["Adaptive Career Engine (Local 10-Track Rubric)"]
    GitHub["GitHub Search REST API (Optional GITHUB_TOKEN)"]
    YouTube["YouTube Data API v3 (Optional YOUTUBE_API_KEY)"]
    Tavily["Tavily Web Search API (Optional TAVILY_API_KEY)"]
    Remotive["Remotive Public Remote Jobs API + Portal Links"]
    MongoDB["MongoDB Atlas (Official mongodb v6 Driver + 10 Collections)"]
    FileStore["Local JSON FileStore (Dev / Explicit Demo Mode Only)"]
  end

  Browser --> Router
  Router --> ApiClient
  ApiClient --> Security
  Security --> RateLimit
  RateLimit --> AuthMW
  AuthMW --> Routes
  Routes --> AIService
  Routes --> EcoService
  Routes --> Storage
  AIService -->|GEMINI_API_KEY present| Gemini
  AIService -->|Fallback / Offline| Fallback
  EcoService --> GitHub
  EcoService --> YouTube
  EcoService --> Tavily
  EcoService --> Remotive
  Storage -->|Production MONGODB_URI| MongoDB
  Storage -->|Local Dev / Demo| FileStore
```

### 2. User Journey Workflow

```mermaid
flowchart TD
  Intro["First-Visit Intro (sessionStorage + Skip + Reduced Motion)"] --> Landing["Public Landing Page (/) & Legal Pages"]
  Landing --> AuthChoice{"Sign In, Register, or Demo Login"}
  AuthChoice -->|New User| Onboarding["5-Step Onboarding Wizard"]
  AuthChoice -->|Demo / Returning User| Dashboard["Overview Dashboard (/app/dashboard)"]

  Onboarding --> UnsureCheck{"Target Career Known?"}
  UnsureCheck -->|No: Exploring Options| Discovery["Career Discovery & Side-by-Side Comparison"]
  Discovery --> SelectCareer["Select Target Specialization"]
  SelectCareer --> SkillGap["Skill Gap Analysis (Strong / Developing / Missing)"]
  UnsureCheck -->|Yes| SkillGap

  SkillGap --> Roadmap["Weekly Personalized Roadmap"]
  SkillGap --> LearningHub["Learning Hub (Catalog / Research / YouTube / GitHub / Opportunities)"]
  LearningHub -->|Add to Roadmap| Roadmap
  Roadmap --> ToggleTask["Toggle Tasks -> Real Activity Log"]
  Roadmap --> DailyMission["Today's AI Mission Generator"]
  Roadmap --> Projects["Portfolio Project Blueprints (Planned / In-Progress / Completed)"]
  ToggleTask --> Analytics["Progress Analytics & Real Streaks"]
  Projects --> Analytics
  Analytics --> Mentor["4-Mode AI Career Mentor + Saveable Resources"]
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

  Client->>Express: POST /api/chat/send (JWT + message + mode)
  Express->>Express: Verify HS256 JWT, validate mode, check aiLimiter
  Express->>Store: Fetch profile, roadmap, savedProjects, savedResources, streak
  Store-->>Express: Scoped non-PII educational context
  Express->>Store: Persist user message (chats collection)
  Express->>AI: getMentorResponse(nonPiiContext, mode)

  alt GEMINI_API_KEY configured
    AI->>Gemini: HTTPS POST with x-goog-api-key header (15s timeout)
    alt 200 OK & valid response
      Gemini-->>AI: Contextual coaching text
    else Network error, timeout, or non-200
      AI->>AI: Fallback cleanly to mode-aware Adaptive Demo reply
    end
  else Demo / Offline Mode
    AI->>AI: Deterministic Adaptive Engine reply + curated resources
  end

  AI-->>Express: Structured reply + mode + suggestedResources + isDemoMode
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
  ApiLayer --> EnvSecrets["Render Env Vars (NODE_ENV=production, JWT_SECRET, MONGODB_URI, GEMINI_API_KEY, Optional YOUTUBE/GITHUB/TAVILY, CLIENT_URL)"]
  ApiLayer -->|TLS Connection Pool| Atlas["MongoDB Atlas Cluster (10 Indexed Collections)"]
  ApiLayer -->|HTTPS x-goog-api-key| GoogleAI["Google Gemini / Optional Discovery APIs"]
```

---

## Technology Stack

| Layer | Technologies Used in Repository | Notes |
| --- | --- | --- |
| **Frontend UI** | React `18.3.1`, `esbuild` `0.25.0`, Tailwind CSS (bundled runtime), Lucide icons (`0.475.0`) | CSS variable typography scale (`Plus Jakarta Sans`, `Instrument Serif`, `JetBrains Mono`) |
| **Motion & Intro** | Custom SVG + CSS choreography (`IntroAnimation.jsx`) + CSS keyframes | Session-scoped playback, **Skip Intro**, `prefers-reduced-motion` support, zero 3D dependencies |
| **Routing & SEO** | HTML5 `pushState`/`popstate` router, dynamic `<title>` / `<meta name="robots">` / canonical tags, React `ErrorBoundary` | Indexable public routes; `noindex, nofollow` on `/app/*` and `404` |
| **Backend API** | Node.js `>=20`, Express `4.21.2`, `cors`, `dotenv` | Serves REST `/api/*` and compiled `client/dist/` from one origin |
| **Authentication** | `jsonwebtoken` `9.0.2` (`HS256`, 7d expiry), `bcryptjs` `2.4.3` | Password validation (`8–128` chars), auto client sign-out recovery on `401`/`403` |
| **Persistence** | Official `mongodb` driver `6.12.0` + JSON `FileStore` (`dev`/`demo` only) | Fail-fast in production if `MONGODB_URI` is missing unless `ALLOW_EPHEMERAL_DEMO=true` |
| **AI & Ecosystem** | Gemini 2.0 Flash (`x-goog-api-key`, `15s` timeout), Adaptive Career Engine, GitHub Search REST API, Remotive Public Jobs API, optional YouTube Data API v3, optional Tavily Search API | Server-side TTL cache (`8m`), outbound `http:`/`https:` URL validation, honest fallback labels |
| **Testing & CI** | Node test runner (`node:test` + `node:assert/strict`), Headless Edge CDP QA, GitHub Actions CI | Verified across `1440×900`, `1366×768`, `768×1024`, `390×844` |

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
│   │   ├── api.js                       # Central fetch wrapper, JWT & 401/403 recovery
│   │   ├── App.jsx                      # History router, metadata manager, workspace shell
│   │   ├── main.jsx                     # ErrorBoundary entry mount
│   │   ├── index.css                    # Typography system, motion keyframes & reduced-motion
│   │   ├── components/                  # IntroAnimation, Navbar, Footer, Sidebar, BrandMark, ErrorBoundary, AiDisclaimerNote, Modals
│   │   └── pages/                       # Landing, Overview, LearningHub, Integrations, Discovery, SkillGap, Roadmap, Mission, Projects, Progress, 4-Mode Mentor, Legal/Info & 404
│   └── vendor/                          # Vendored Tailwind runtime & Lucide module
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── PRIVACY_POLICY.md
│   ├── TERMS_AND_CONDITIONS.md
│   ├── AI_DISCLAIMER.md
│   └── screenshots/                     # Verified UI captures across Desktop & Mobile
├── server/
│   ├── src/
│   │   ├── config/                      # env.js, db.js (10 MongoDB collections + indexes), filestore.js, storage.js
│   │   ├── middleware/                  # auth.js, security.js, rateLimit.js (auth/ai/discovery/contact/api)
│   │   ├── routes/                      # auth, profile, career, roadmap, mission, projects, learningHub, integrations, chat, progress, contact
│   │   ├── services/
│   │   │   ├── aiService.js             # Gemini 2.0 Flash + Adaptive Engine + Mentor Modes
│   │   │   └── ecosystemService.js      # Learning Hub catalog, YouTube, GitHub, AI Research, Opportunity Finder
│   │   ├── utils/validators.js          # Explicit field whitelisting, bounds & URL safety validation
│   │   └── server.js                    # Express app factory, static serving, /api/health, graceful shutdown
│   └── tests/api.test.mjs               # Isolated backend API & security isolation suite
├── .env.example & server/.env.example
├── CONTRIBUTING.md
├── Dockerfile
├── LICENSE
├── render.yaml
└── SECURITY.md
```

---

## REST API Reference

All `/api/*` routes are rate-limited globally (`apiLimiter`: `300 req / 15m`), sanitize `$`-prefixed / prototype keys, validate payloads, and return JSON errors (including explicit JSON `404` on unknown `/api/*` paths).

| Method & Path | Auth | Extra Limiter | Purpose |
| --- | --- | --- | --- |
| `GET /api/health` | Public | — | Reports `status`, `storageMode` (`mongodb` \| `filestore`), `isLiveAI`, `aiMode`, `environment` |
| `POST /api/auth/register` | Public | `authLimiter` | Register user (`name`, valid `email`, `8–128` char password), returns `HS256` JWT |
| `POST /api/auth/login` | Public | `authLimiter` | Authenticate existing user via bcrypt check, returns JWT |
| `POST /api/auth/demo-login` | Public | `authLimiter` | Creates/loads isolated demo student profile (`Alex Chen`) |
| `GET /api/auth/me` | JWT | — | Returns authenticated `{ id, name, email }` |
| `GET /api/profile` | JWT | — | Fetches user profile, onboarding flag, computed readiness, and workspace stats |
| `POST /api/profile/onboarding` | JWT | — | Saves 5-step onboarding profile (`targetCareer` or `isCareerUnsure`) & clears stale daily mission |
| `PUT /api/profile` | JWT | — | Whitelisted partial profile update |
| `GET /api/career/recommendations` | JWT | `aiLimiter` | Generates matched roles across the 10 tech tracks with match rationales |
| `POST /api/career/skill-gap` | JWT | `aiLimiter` | Evaluates declared skills vs. track rubric into `strong`, `developing`, `missing` |
| `POST /api/career/select` | JWT | — | Sets active `targetCareer` and resets today's mission |
| `GET /api/roadmap` | JWT | — | Fetches roadmap (auto-generates once a concrete career is selected) |
| `POST /api/roadmap/generate` | JWT | `aiLimiter` | Rebuilds weekly phases calibrated to clamped `weeklyHours` & `desiredTimeline` |
| `POST /api/roadmap/task/:taskId/toggle` | JWT | — | Toggles task completion (`404` on invalid ID), logs/reverts `activityLogs` minutes |
| `GET /api/mission/today` | JWT | — | Fetches or initializes today's 3 time-budgeted daily tasks |
| `POST /api/mission/generate` | JWT | `aiLimiter` | Rebuilds daily mission for clamped `dailyHours` |
| `POST /api/mission/task/:taskId/toggle` | JWT | — | Toggles daily mission task (`404` on invalid ID) and updates streak/minutes |
| `GET /api/projects/recommendations` | JWT | `aiLimiter` | Recommends beginner/intermediate/advanced portfolio project blueprints |
| `GET /api/projects/saved` | JWT | — | Lists user's saved project tracker items |
| `POST /api/projects/save` | JWT | — | Whitelists and saves a project to user's portfolio plan |
| `PATCH /api/projects/saved/:projectId` | JWT | — | Updates status (`Planned` \| `In-Progress` \| `Completed`) cleanly & syncs completion minutes |
| `DELETE /api/projects/saved/:projectId` | JWT | — | Removes saved project owned by authenticated user |
| `GET /api/learning-hub/feed` | JWT | — | Returns personalized catalog recommendations, 10 categories, saved & recent resources |
| `GET /api/learning-hub/youtube` | JWT | `discoveryLimiter` | Searches YouTube Data API v3 (`YOUTUBE_API_KEY`) or returns curated + search links |
| `GET /api/learning-hub/github` | JWT | `discoveryLimiter` | Searches public GitHub REST API (`GITHUB_TOKEN` optional) with Pathora difficulty estimates |
| `POST /api/learning-hub/research` | JWT | `discoveryLimiter`, `aiLimiter` | Retrieves Tavily/Curated/GitHub sources + separates Gemini/Adaptive study summary |
| `GET /api/learning-hub/opportunities` | JWT | `discoveryLimiter` | Fetches live Remotive remote roles + external portal search links (internships/hackathons/scholarships) |
| `POST /api/learning-hub/save` | JWT | — | Validates HTTP/HTTPS URL and saves resource scoped to user |
| `POST /api/learning-hub/saved/:id/toggle` | JWT | — | Toggles completion status & updates `activityLogs` (`resource` minutes) |
| `DELETE /api/learning-hub/saved/:id` | JWT | — | Removes saved resource & associated completion activity |
| `POST /api/learning-hub/saved/:id/add-to-roadmap` | JWT | — | Inserts Learning Hub resource directly into Week 1 of user's active Roadmap |
| `POST /api/learning-hub/view` | JWT | — | Records recently viewed resource (capped cleanly at 12 per user) |
| `GET /api/integrations/status` | JWT | — | Returns non-secret provider availability statuses & privacy notes |
| `GET /api/progress/summary` | JWT | — | Aggregates genuine logged hours, consecutive streak, milestones, and 7-day telemetry |
| `GET /api/chat/history` | JWT | — | Retrieves chronological AI mentor messages |
| `POST /api/chat/send` | JWT | `aiLimiter` | Persists query (`<= 2000` chars) & responds in chosen mentor `mode` + suggested resources |
| `POST /api/contact` | Public | `contactLimiter` | Validates & saves contact inquiry (`website` honeypot drops bots; SMTP email disabled by default) |

---

## Database Schema & Storage

Both MongoDB Atlas (`server/src/config/db.js`) and FileStore implement identical isolation across 10 collections via `Storage`:

| Collection | Indexes | Core Fields |
| --- | --- | --- |
| `users` | `email` (unique), `id` (unique) | `id`, `name`, `email`, `password` (bcrypt hash), `createdAt` |
| `profiles` | `userId` (unique) | `userId`, `education`, `degree`, `branch`, `semester`, `interests[]`, `skills[]`, `targetCareer`, `isCareerUnsure`, `dailyHours`, `weeklyHours`, `targetTimeline`, `experienceLevel` |
| `roadmaps` | `userId` (unique) | `userId`, `targetCareer`, `progressPercent`, `completedTasksCount`, `totalTasksCount`, `phases[]` |
| `missions` | `(userId, missionDate)` (unique) | `userId`, `missionDate`, `tasks[]`, `totalMinutes`, `completedCount` |
| `savedProjects` | `(userId, id)` (unique) | `userId`, `id`, `name`, `tier`, `status`, `techStack[]`, `coreFeatures[]`, `stepByStepPlan[]` |
| `savedResources` | `(userId, id)` (unique) | `userId`, `id`, `title`, `url`, `platform`, `category`, `skill`, `difficulty`, `pricingType`, `completed`, `addedToRoadmap`, `savedAt` |
| `recentResources` | `(userId, viewedAt)` | `userId`, `id`, `title`, `url`, `platform`, `viewedAt` (capped at 12 per user) |
| `chats` | `(userId, createdAt)` | `id`, `userId`, `role`, `mode`, `content`, `suggestedResources[]`, `isDemoMode`, `createdAt` |
| `activityLogs` | `(userId, timestamp)` | `id`, `userId`, `refId`, `type`, `title`, `date`, `minutes`, `timestamp` |
| `contacts` | `createdAt` | `id`, `name`, `email`, `topic`, `message`, `status`, `emailDispatched`, `createdAt` |

---

## Environment Variables

Copy `.env.example` / `server/.env.example` to `server/.env` locally (never commit `.env` files):

| Variable | Default / Dev Behavior | Production Requirement | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | `development` | Set `production` | Enables fail-fast JWT & MongoDB checks, strict CORS, and `HSTS` |
| `PORT` | `5000` | Auto-set by Render | Backend HTTP listening port |
| `JWT_SECRET` | Loaded from `server/.env` or ephemeral dev hex | **Required** (`>= 32` random chars) | Signs & verifies `HS256` session JWTs |
| `MONGODB_URI` | Uses FileStore when blank | **Required** unless demo flag true | MongoDB Atlas SRV connection string |
| `ALLOW_EPHEMERAL_DEMO` | `false` | Keep `false` | Explicit opt-in to run production without `MONGODB_URI` |
| `GEMINI_API_KEY` | Adaptive Demo Engine fallback | Optional (recommended for live LLM) | Server-only Google Gemini API key (`x-goog-api-key`) |
| `YOUTUBE_API_KEY` | Curated channels & search portal fallback | Optional | Enables live YouTube Data API v3 search in Learning Hub |
| `GITHUB_TOKEN` | Unauthenticated GitHub REST search | Optional | Increases server GitHub repository API rate limit |
| `TAVILY_API_KEY` | Curated + GitHub + direct links fallback | Optional | Enables live external web search retrieval in AI Research |
| `CLIENT_URL` | Allows localhost + `5173` | **Required** for explicit origin | Comma-separated allowed origins (`RENDER_EXTERNAL_URL` also accepted) |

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

### Verification Summary
- **Backend Automated Suite (`npm test` → [`server/tests/api.test.mjs`](server/tests/api.test.mjs)):** Verified 6 test cases in `node:test` covering health/security headers, JSON 404/400 error handling, JWT enforcement, `isCareerUnsure` guard, skill gap & mission toggling (`404` on invalid IDs), project lifecycle & revenue/hours cleanup, Learning Hub save + XSS URL guard + resource-to-roadmap persistence + cross-user resource isolation, integrations secret safety, YouTube fallback, Mentor mode replies, and contact spam/rate limiting.
- **V2 Browser Redesign & Ecosystem QA:** Verified via headless Microsoft Edge CDP across **Desktop (`1440×900`)**, **Laptop (`1366×768`)**, **Tablet (`768×1024`)**, and **Mobile (`390×844`)** covering:
  - Signature Intro choreography (first-visit auto-finish, same-session suppression on return, `Skip Intro`, suppression on `/about` and `/app/*`, `prefers-reduced-motion: reduce` bypass).
  - Demo Workspace login, Redesigned Dashboard Unified Command Bar, Learning Hub search/save/`Add to Roadmap` (`16 tasks`), AI Topic Research, YouTube fallback, live GitHub REST API repository discovery (`Pathora Estimate`), Remotive + Portal Opportunity Finder, 4-Mode AI Mentor, and Integrations UI (`consoleErrors: []`, `exceptions: []`, `unexpectedHttpErrors: []`).

---

## Security, Privacy & Production Deployment

- Security controls, HTTP headers, rate limiters, and **API Key Rotation Procedures** are documented in [`SECURITY.md`](SECURITY.md).
- Data minimization disclosures and third-party integration privacy scopes live in [`docs/PRIVACY_POLICY.md`](docs/PRIVACY_POLICY.md) and `/privacy` (preserving honest non-certified status under DPDP Act 2023 principles).
- Production Blueprint deployment via Render + MongoDB Atlas ([`render.yaml`](render.yaml) / [`Dockerfile`](Dockerfile)) is detailed in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## Known Limitations

- **API Key Dependent Integrations:** When `GEMINI_API_KEY`, `YOUTUBE_API_KEY`, or `TAVILY_API_KEY` are unset on the backend, live LLM generation, YouTube Data API calls, and live web search transparently run in their labeled fallback / curated search-link modes.
- **Opportunity Portals:** Live remote job listings fetch from Remotive's public API; regional internships, hackathons, and scholarships link cleanly to external portal searches rather than scraping protected third-party job boards.
- **Contact Form & Account Deletion:** `/api/contact` persists messages to database storage without sending outbound SMTP email by default; full self-service `DELETE` account removal should be added prior to commercial launch.
- **Legal Template Placeholders:** Bracketed `[Operator / Organization Name]` and contact placeholders in Privacy/Terms pages must be populated by the deploying operator.

---

## Contributing & License

- Contributions welcome — read [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Released under the MIT License — see [`LICENSE`](LICENSE).
