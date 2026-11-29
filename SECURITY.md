# Security Policy

## Implemented Application Safeguards

PATHORA implements layered security controls across authentication, input handling, data isolation, HTTP transport headers, and outbound AI requests:

- **Password & Token Security**:
  - Passwords hashed with `bcryptjs` (`genSalt(10)`) and enforced length limits (`8–128` characters).
  - Stateless `HS256` JSON Web Tokens signed and verified using `JWT_SECRET` (`server/src/config/env.js` & `server/src/middleware/auth.js`).
  - Production boots fail fast if `JWT_SECRET` is missing.
- **Database Isolation & Persistence Guard**:
  - Every authenticated endpoint scopes queries to `req.user.id` from the verified JWT payload, preventing cross-user reads or mutations across roadmaps, saved projects, missions, chats, and profiles.
  - Production boots fail fast if `MONGODB_URI` is missing or unreachable unless `ALLOW_EPHEMERAL_DEMO=true` is explicitly intended.
- **Request Hardening & Rate Limiting (`server/src/middleware/`)**:
  - `securityHeaders` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security` (in production), and `Content-Security-Policy`; `X-Powered-By` is disabled.
  - `sanitizeInputs` recursively strips `$`-prefixed operators and prototype-pollution keys (`__proto__`, `constructor`, `prototype`).
  - `validators.js` enforces explicit field whitelisting, string/number clamping, email format validation, and enum checks (e.g., allowed project statuses).
  - Sliding-window rate limiters guard global API calls (`300 / 15m`), auth (`30 / 15m`), AI endpoints (`45 / 15m`), and public contact inquiries (`5 / 15m`, plus honeypot spam filtering).
- **AI Key & Timeout Hygiene**:
  - `GEMINI_API_KEY` stays strictly server-side and is passed via the `x-goog-api-key` header (never in query URLs or client bundles), with a 15-second `AbortController` timeout and local fallback.

## Supported Versions

| Branch / Release | Supported |
| --- | --- |
| `main` (current codebase) | Yes |

## Reporting a Vulnerability

If you discover a security vulnerability, please do **not** open a public GitHub issue with exploit details.

- Report responsibly to the repository maintainer at **`[security-contact@example.com — replace prior to public release]`** or submit a private security advisory through GitHub Security Advisories if enabled on the repository.
- Include reproduction steps, impacted endpoints/files, and potential impact so the issue can be reproduced and patched quickly.
