# PATHORA AI — System Architecture

This document captures the verified runtime architecture, user onboarding and execution workflow, AI request/fallback pipeline, and production deployment layout for **PATHORA — AI Career Navigator**.

## 1. System Architecture Diagram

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

## 2. End-to-End User Workflow Diagram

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

## 3. AI Processing & Fallback Sequence Diagram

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

## 4. Production Deployment Diagram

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

## 5. Storage Schema Overview

All 8 collections / FileStore tables isolate data by `userId` (except `users` and `contacts`):

- `users`: `{ id, name, email (unique), password (bcrypt hash), createdAt }`
- `profiles`: `{ userId (unique), education, degree, branch, semester, interests[], skills[], targetCareer, isCareerUnsure, dailyHours, weeklyHours, targetTimeline, experienceLevel, updatedAt }`
- `roadmaps`: `{ userId (unique), targetCareer, progressPercent, completedTasksCount, totalTasksCount, phases[] }`
- `missions`: `{ userId, missionDate, targetCareer, totalMinutes, completedCount, tasks[] }`
- `savedProjects`: `{ id, userId, name, tier, status (Planned|In-Progress|Completed), techStack[], savedAt }`
- `chats`: `{ id, userId, role (user|assistant), content, isDemoMode, createdAt }`
- `activityLogs`: `{ id, userId, refId, type, title, date, minutes, timestamp }`
- `savedResources`: `{ id, userId, title, url, platform, category, skill, difficulty, pricingType, completed, addedToRoadmap, savedAt }` (indexed `{ userId: 1, id: 1 }` unique)
- `recentResources`: `{ id, userId, title, url, viewedAt }` (indexed `{ userId: 1, viewedAt: -1 }`, capped at 12 per user)
- `contacts`: `{ id, name, email, topic, message, status, emailDispatched, createdAt }`
