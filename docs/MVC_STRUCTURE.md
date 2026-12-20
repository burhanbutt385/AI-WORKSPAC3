# Strict MVC Structure

## 1. Layer Responsibilities

| Layer | Directory | Responsibility | Prohibited Actions |
|---|---|---|---|
| **Routes** | `backend/src/routes/` | Map REST endpoints to middleware and controller methods | No SQL, no business rules |
| **Middleware** | `backend/src/middleware/` | JWT auth, role guards, Zod request validation, rate limiting, error handling | No domain persistence |
| **Controllers** | `backend/src/controllers/` | Parse validated input, enforce business rules, call Models & Services, return JSON | No raw SQL or Supabase queries |
| **Models** | `backend/src/models/` | Supabase PostgreSQL CRUD, joins, pagination, company filtering | Never send HTTP responses |
| **Services** | `backend/src/services/` | Gemini AI integration, notifications, progress calculation, reports, storage | No Express `req`/`res` objects |
| **Frontend Views** | `frontend/src/pages/` & `components/` | Render UI, call Axios service modules | Zero direct DB queries or Gemini keys |

## 2. Folder Tree
```text
ai-workspace/
├── frontend/src/
│   ├── assets/        ├── components/    ├── context/
│   ├── hooks/         ├── layouts/       ├── pages/
│   ├── routes/        ├── services/      ├── styles/
│   ├── utils/         ├── App.jsx        └── main.jsx
├── backend/src/
│   ├── config/        ├── constants/     ├── controllers/
│   ├── middleware/    ├── models/        ├── routes/
│   ├── services/      ├── utils/         ├── validators/
│   ├── app.js         └── server.js
├── supabase/
│   ├── migrations/    ├── policies/      └── seed.sql
└── docs/
```
