# Contributing to PATHORA AI

Thank you for helping improve **PATHORA — AI Career Navigator**.

## Development Environment Setup

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`
- Optional: MongoDB Atlas connection string (`MONGODB_URI`) and Google Gemini API key (`GEMINI_API_KEY`)

### Setup Steps
1. Fork and clone the repository:
   ```bash
   git clone https://github.com/Manoj24-mj/hack-edu-planner.git
   cd hack-edu-planner
   ```
2. Install server and client dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   cd ..
   ```
3. Configure environment variables cleanly:
   ```bash
   cp server/.env.example server/.env
   ```
   Edit `server/.env` and set a strong random `JWT_SECRET` (do **not** commit `server/.env`).
4. Build the frontend bundle and run the application:
   ```bash
   cd client && npm run build
   cd .. && npm start
   ```
   The server listens on `http://localhost:5000` cleanly in local FileStore + Adaptive Engine mode even without MongoDB or Gemini credentials.

## Verification Checklist Before Opening a PR

1. Run backend automated API & security tests:
   ```bash
   cd server && npm test
   ```
2. Rebuild frontend assets cleanly with zero errors:
   ```bash
   cd client && npm run build
   ```
3. Verify no secrets or local state files are staged:
   - Never commit `server/.env`, `server/data/db.json`, API keys, or `node_modules/`.
4. Preserve visual design tokens and accessibility:
   - Warm canvas `#F8F7F4`, clean `#FFFFFF` surfaces, subtle 1px `stone-200` borders, deep slate `#0F172A` ink typography, Electric Blue `#2563EB` accents, Lucide icons, and responsive mobile support.
5. Do not add fabricated metrics, dummy compliance claims, or mocked test assertions.

## Pull Request Process
- Keep commits focused and descriptive.
- Complete the checklist in `.github/PULL_REQUEST_TEMPLATE.md`.
- Describe how you tested both desktop and mobile viewports when changing UI components.
