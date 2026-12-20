# Testing & Verification

## 1. Automated Backend Test Suites
Run with:
```bash
cd ai-workspace/backend
npm test
```

| Test File | Scope Covered |
|---|---|
| `tests/auth.test.js` | Health check, missing/invalid JWT (401), inactive profile (403), login validation, `/api/auth/me`, logout |
| `tests/rbac.test.js` | 5-role authorization boundaries, developer self-approval block, Level 2 review guard |
| `tests/projects.test.js` | Project creation, M:N team assignment, status updates, milestone creation & approval |
| `tests/tickets.test.js` | Ticket creation/notifications, progress logging, client internal-comment filtering, 2-level review escalation, progress recalculation |
| `tests/gemini.test.js` | Structured requirement breakdown without auto-ticket creation, controlled function calling RBAC, invalid key / quota / malformed JSON resilience |
| `tests/security.test.js` | Cross-company isolation, cross-client isolation, static scan ensuring zero backend secret keys in `frontend/src` |

## 2. Frontend Verification
Run `npm run build` in `ai-workspace/frontend` to verify React JSX compilation, Tailwind CSS bundling, and Vite production build output.
