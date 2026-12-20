# Supabase PostgreSQL Database Design

## 1. Tables (21 Total)
1. `companies` — Tenant organizations.
2. `profiles` — User accounts linked 1:1 with `auth.users`.
3. `clients` — Client company records (optionally linked to a `CLIENT` user profile).
4. `teams` — Configurable engineering teams (`Frontend`, `Backend`, `QA`, etc.) with `team_head_id`.
5. `team_members` — Many-to-Many bridge between `teams` and developer `profiles`.
6. `projects` — Software projects owned by `company_id`, linked to `clients` and `manager_id`.
7. `project_teams` — Many-to-Many bridge between `projects` and `teams`.
8. `requirements` — Client project specifications, review status, history, and `ai_analysis` JSONB.
9. `requirement_attachments` — Uploaded requirement documents metadata.
10. `milestones` — Project delivery milestones with approval tracking.
11. `tickets` — Development tasks/bugs/testing items with status, priority, effort, and deadlines.
12. `ticket_comments` — Ticket discussion comments (`is_internal` hides internal notes from clients).
13. `ticket_attachments` — Ticket files and developer work evidence.
14. `ticket_activity_logs` — Per-ticket audit trail.
15. `progress_updates` — Developer daily progress reports and logged hours.
16. `reviews` — Two-level review records (Level 1 = Team Head, Level 2 = Project Manager).
17. `change_requests` — Post-submission client scope changes and AI impact analyses.
18. `notifications` — In-app user notifications.
19. `ai_conversations` — Persisted Gemini assistant chat sessions.
20. `ai_messages` — Conversation messages and executed tool call metadata.
21. `activity_logs` — Organization-wide security and operational audit trail.

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    companies ||--o{ profiles : "has"
    companies ||--o{ clients : "has"
    companies ||--o{ teams : "has"
    companies ||--o{ projects : "has"
    teams ||--o{ team_members : "contains"
    profiles ||--o{ team_members : "joins"
    clients ||--o{ projects : "sponsors"
    projects ||--o{ project_teams : "assigned"
    teams ||--o{ project_teams : "participates"
    projects ||--o{ requirements : "defines"
    requirements ||--o{ requirement_attachments : "has"
    projects ||--o{ milestones : "tracks"
    projects ||--o{ tickets : "contains"
    tickets ||--o{ ticket_comments : "has"
    tickets ||--o{ ticket_attachments : "has"
    tickets ||--o{ ticket_activity_logs : "logs"
    tickets ||--o{ progress_updates : "tracks"
    tickets ||--o{ reviews : "undergoes"
    projects ||--o{ change_requests : "receives"
    profiles ||--o{ notifications : "receives"
    profiles ||--o{ ai_conversations : "owns"
    ai_conversations ||--o{ ai_messages : "contains"
```

## 3. Row Level Security (RLS)
`supabase/policies/rls_policies.sql` enables RLS on all 21 tables and uses `SECURITY DEFINER` helper functions (`current_user_company_id()`, `current_user_role()`, `current_client_id()`, `can_access_project(uuid)`) to isolate companies, prevent clients from reading internal comments or other clients' projects, and restrict AI chats and notifications to their owners.
