# PATHORA — AI Career Navigator

> **Your potential. A clearer path.**  
> An editorial-grade, full-stack AI career navigation platform taking students from career confusion to structured daily execution.

---

## The Problem

Students entering technology struggle with four compounding problems:
1. **Career paralysis**: Unsure which track (Full Stack, AI/ML, Cybersecurity, Data, Cloud, UI/UX) fits their background.
2. **Opaque skill gaps**: No clear view of which skills they already satisfy vs. which core gaps hold them back.
3. **Generic roadmaps**: Static syllabi that ignore current proficiency or realistic weekly hours.
4. **Daily overwhelm**: Staring at months of material without knowing what single small actions move the needle today.

---

## What Pathora Solves

- **5-Step Calibrated Onboarding**: Captures name, degree, branch, semester, current technical skills with proficiency levels (*Beginner / Intermediate / Advanced*), interests, target role (or *"I'm not sure yet"*), and daily/weekly availability.
- **Career Discovery & Side-by-Side Comparison**: Evaluates academic background, interests, and existing skills across 10 tech roles with transparent match scoring (`Interest alignment 45% + Skill overlap 35% + Academic synergy 20%`), day-to-day responsibilities, and side-by-side comparison.
- **Visual Skill Gap Radar**: Compares current proficiency against role benchmarks using a comparative progress chart and groups skills into **Strong**, **Skills to Improve**, and **Missing**, explaining *why each skill matters* and *what to learn next*.
- **Personalized Roadmap Across 10 Tracks**: Generates phase-by-phase, week-by-week curricula tailored to target role, existing proficiency, and weekly hour budget. Interactive completion updates progress immediately and persists.
- **Today's Mission (Signature Feature)**: Selects 3 daily tasks (*Quick Win*, *Core Challenge*, *Hands-On Build*) anchored in the student's actual roadmap and sized strictly within daily availability.
- **Original Portfolio Blueprints**: Recommends non-generic Beginner, Intermediate, and Advanced projects per career with problem statements, step-by-step build instructions, and status tracking (*Planned / In-Progress / Completed*).
- **Honest Progress Dashboard**: Tracks real logged hours, consecutive active streak, roadmap completion, upcoming milestones, and 7-day consistency with zero fabricated statistics.
- **Context-Aware AI Career Mentor**: Conversational advisor connected to the student's live profile, skill gaps, next roadmap tasks, and saved projects.

---

## Architecture & Tech Stack

- **Frontend**: React 18, Tailwind CSS, Lucide React, Custom SVG Data Visualizations, `esbuild` local bundler (`client/build.mjs`)
- **Backend**: Node.js + Express (`server/src/server.js`)
- **Authentication**: JWT + bcryptjs (`server/src/middleware/auth.js`, `server/src/routes/authRoutes.js`)
- **AI Layer**: Google Gemini API (`gemini-2.0-flash`) via backend service (`server/src/services/aiService.js`) with structured JSON outputs and a transparent, career-specific **Demo Mode** fallback across all 10 tracks when `GEMINI_API_KEY` is omitted
- **Persistence**: Optional MongoDB Atlas (`MONGODB_URI`) with automatic fallback to resilient local JSON persistence (`server/src/config/filestore.js`)

---

## Quick Start

```bash
# 1. Install server dependencies
cd server && npm install && cd ..

# 2. Build frontend bundle into client/dist/
cd client && npm install && npm run build && cd ..

# 3. Start unified application & API server on port 5000
npm start
```

Open **`http://localhost:5000`** in your browser.

- Click **Explore live demo** -> **Launch Demo** for instant 1-click access as a pre-seeded CS student (**Alex Chen**).
- Or click **Start free** to register a new account starting honestly at `0h` / `0%` and complete the 5-step onboarding.

---

## Environment Variables (`.env.example`)

```env
PORT=5000
MONGODB_URI=
JWT_SECRET=pathora_hackathon_super_secret_jwt_key_2026
GEMINI_API_KEY=
CLIENT_URL=http://localhost:5173
```

---

## Demo Walkthrough

1. **Landing Page (`http://localhost:5000`)**: Switch tracks (`Full Stack`, `AI / ML`, `Cybersecurity`) and toggle tasks inside the interactive preview card, then explore the Career Exploration specification viewer.
2. **Onboarding / Demo Workspace**: Register a new student (verify honest `0h / 0 days` empty state) or sign in via **Launch Demo**.
3. **Today's Mission**: Check off a task and observe logged hours and 7-day consistency update immediately and persist across refresh.
4. **Skill Gap Analysis**: Switch the benchmark role dropdown across any of the 10 careers to inspect the comparative target-zone visualization.
5. **Career Discovery**: Compare 2–3 recommended paths side-by-side and lock in a target career.
6. **Roadmap & Projects**: Toggle roadmap tasks, adjust weekly hours/timeline, and save project blueprints to your portfolio plan.
7. **AI Career Mentor**: Ask *"What should I learn next based on my gaps?"* and inspect advice citing your exact skill gaps and roadmap tasks.
