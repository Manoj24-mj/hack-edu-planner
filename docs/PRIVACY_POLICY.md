# Privacy Policy — PATHORA AI

> **Template Notice:** Bracketed placeholders (e.g., `[Operator / Organization Name]`, `[Effective Date]`) must be updated by the deploying operator prior to operating a public commercial deployment.

**Effective Date:** `[To be set upon public launch]`  
**Data Controller:** `[Operator / Organization Name]`  
**Privacy Contact Placeholder:** `[privacy-contact@example.com — replace before launch]`

## 1. Scope & Product Overview
**PATHORA — AI Career Navigator** is an educational career planning application built to help students analyze skill gaps, compare engineering career tracks, build structured learning roadmaps, and practice interview/portfolio preparation.

## 2. Information Processed by the Platform

| Data Category | Examples in Codebase | Storage Mechanism | Purpose |
| --- | --- | --- | --- |
| Account Credentials | Full name, lowercase email, `bcryptjs` password hash (`createdAt`) | `users` collection | Authentication & session ownership |
| Career & Academic Profile | Education level, degree, branch, semester, interests, self-assessed skills, target career, weekly/daily study hours, timeline | `profiles` collection | Career matching, readiness scores, roadmap pacing |
| Roadmap & Mission State | Weekly phases, task checkboxes, daily learning missions | `roadmaps`, `missions` collections | Learning execution tracking |
| Portfolio Projects & Activity | Saved project plans, status (`Planned` / `In-Progress` / `Completed`), activity timestamps & minutes | `savedProjects`, `activityLogs` collections | Genuine analytics & streak computation |
| AI Mentor Transcripts | User chat messages and assistant replies | `chats` collection | Context-aware follow-up career guidance |
| Public Inquiries | Name, email, topic, message text from `/contact` | `contacts` collection | Support, bug triage, privacy/data inquiries |

Plaintext passwords are never stored. Client browsers store only `pathora_token` (7-day signed `HS256` JWT) and `pathora_user` UI summary inside `localStorage` for API authorization — Pathora sets no third-party advertising cookies or behavioral tracking pixels.

## 3. AI API Data Handling (`GEMINI_API_KEY`)
- When configured on the backend server with `GEMINI_API_KEY`, context-scoped career prompts (skills, target track, roadmap summary, mentor query) are transmitted over HTTPS to Google Gemini (`generativelanguage.googleapis.com`) using header-based authentication (`x-goog-api-key`).
- API keys never leave the server environment.
- When `GEMINI_API_KEY` is omitted, Pathora runs locally via its deterministic Adaptive Demo Engine with zero external AI data transfer.

## 4. Storage Architecture & User Isolation
- In production (`NODE_ENV=production`), persistence relies on MongoDB Atlas via the official MongoDB Node.js driver (`MONGODB_URI`) unless `ALLOW_EPHEMERAL_DEMO=true` is explicitly intended.
- Protected routes resolve `req.user.id` directly from the verified JWT payload and scope database queries strictly to the owning account (`server/src/config/storage.js`).

## 5. Principles Aligned with India's DPDP Act, 2023
Pathora's architecture incorporates data minimization, explicit collection purpose alignment, and user-level isolation inspired by principles under India's Digital Personal Data Protection (DPDP) Act, 2023. **Important truth notice:** This open-source repository has not undergone third-party legal audit or compliance certification; operators launching commercial deployments remain responsible for appointing a Grievance Officer, publishing localized contact mechanisms, and verifying legal compliance in their jurisdiction.

## 6. User Rights & Data Control
Users may modify onboarding fields, skills, target careers, and saved projects directly inside the workspace UI. Self-service account deletion/export requests on hosted deployments must be submitted via `[privacy-contact@example.com]` or the `/contact` inquiry form (`Privacy & Data Request` topic) until automated account-deletion controls are added by the operator.
