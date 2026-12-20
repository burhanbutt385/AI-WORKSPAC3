# REST API Reference

Base URL: `/api`
All protected endpoints require `Authorization: Bearer <Supabase_JWT>`.
Standard response envelope:
```json
{
  "success": true,
  "message": "...",
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 }
}
```

## Endpoints by Resource

| Resource | Endpoints | Access |
|---|---|---|
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/login`, `POST /api/auth/refresh`, `GET /api/auth/me`, `POST /api/auth/logout` | Public (`login`/`refresh`), Authenticated (`me`/`logout`) |
| **Users** | `GET /api/users`, `GET /api/users/developers/workload`, `GET /api/users/:id`, `POST /api/users`, `PATCH /api/users/:id`, `DELETE /api/users/:id` | Internal roles / Admin |
| **Companies** | `GET /api/companies/me`, `PATCH /api/companies/me`, `GET /api/companies/activity-logs` | Authenticated / Admin / PM |
| **Clients** | `GET /api/clients`, `GET /api/clients/:id`, `POST /api/clients`, `PATCH /api/clients/:id` | Scoped / Admin & PM |
| **Teams** | `GET /api/teams`, `GET /api/teams/:id`, `POST /api/teams`, `PATCH /api/teams/:id`, `POST /api/teams/:id/members`, `DELETE /api/teams/:id/members/:developerId` | Internal / Admin & Team Head |
| **Projects** | `GET /api/projects`, `GET /api/projects/:id`, `GET /api/projects/:id/timeline`, `POST /api/projects`, `PATCH /api/projects/:id`, `PUT /api/projects/:id/teams` | Role & Assignment Scoped |
| **Requirements** | `GET /api/requirements`, `GET /api/requirements/:id`, `POST /api/requirements`, `PATCH /api/requirements/:id/review`, `POST /api/requirements/:id/attachments`, `POST /api/requirements/:id/approve-plan` | Client / PM / Admin |
| **Milestones** | `GET /api/milestones`, `POST /api/milestones`, `PATCH /api/milestones/:id`, `POST /api/milestones/:id/approve` | Project-scoped / PM & Admin |
| **Tickets** | `GET /api/tickets`, `GET /api/tickets/:id`, `POST /api/tickets`, `PATCH /api/tickets/:id`, `POST /api/tickets/:id/attachments` | Project & Role Scoped |
| **Comments** | `GET /api/comments/ticket/:ticketId`, `POST /api/comments`, `DELETE /api/comments/:id` | Project-scoped (`is_internal` hidden from Clients) |
| **Reviews** | `GET /api/reviews`, `POST /api/reviews/submit`, `PATCH /api/reviews/:id/decide` | Internal / Team Head (L1) / PM (L2) |
| **Progress** | `GET /api/progress`, `POST /api/progress` | Internal roles |
| **Change Requests** | `GET /api/change-requests`, `GET /api/change-requests/:id`, `POST /api/change-requests`, `PATCH /api/change-requests/:id/status` | Client / PM / Admin |
| **Notifications** | `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` | Owner only |
| **Reports** | `GET /api/reports/dashboard`, `GET /api/reports/export?type=projects\|teams`, `GET /api/reports/activity-logs` | Role-scoped |
| **Gemini AI** | `POST /api/ai/analyze-requirement`, `POST /api/ai/recommend-teams`, `POST /api/ai/analyze-change-impact`, `POST /api/ai/summarize-report`, `GET /api/ai/conversations`, `POST /api/ai/conversations`, `GET /api/ai/conversations/:id`, `DELETE /api/ai/conversations/:id/messages`, `POST /api/ai/chat` | Rate-limited + Role-scoped |
