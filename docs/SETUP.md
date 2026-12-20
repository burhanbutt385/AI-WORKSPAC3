# Setup & Installation Guide

## 1. Prerequisites
- Node.js 20+ (tested on Node v24.18.0) and npm 10+
- A Supabase project (PostgreSQL + Auth + Storage)
- A Google AI Studio / Gemini API key

## 2. Database Setup (Supabase)
1. In the Supabase SQL Editor, run the migration files in order:
   - `supabase/migrations/001_core_org_and_profiles.sql`
   - `supabase/migrations/002_clients_teams_projects.sql`
   - `supabase/migrations/003_requirements_milestones_tickets.sql`
   - `supabase/migrations/004_reviews_progress_changes.sql`
   - `supabase/migrations/005_notifications_ai_audit.sql`
2. Apply Row Level Security policies:
   - `supabase/policies/rls_policies.sql`
3. Create a private Supabase Storage bucket named `workspace-files`.
4. (Optional) Load the demonstration dataset:
   - `supabase/seed.sql`
   - Set or reset demo account passwords in Supabase Auth Dashboard (no plain-text passwords are stored in git).

## 3. Environment Variables
Copy `.env.example` values into `backend/.env` and `frontend/.env`:
- **Backend (`backend/.env`)**: `PORT`, `CORS_ORIGIN`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-3.8-flash`, `GEMINI_MAX_OUTPUT_TOKENS=4096`, `GEMINI_TEMPERATURE=0.3`.
- **Frontend (`frontend/.env`)**: `VITE_API_BASE_URL=http://localhost:5000/api`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## 4. Install & Run
```bash
# Backend
cd ai-workspace/backend
npm install
npm run dev

# Frontend (new terminal)
cd ai-workspace/frontend
npm install
npm run dev
```

## 5. Run Tests & Production Build
```bash
cd ai-workspace/backend
npm test

cd ai-workspace/frontend
npm run build
```
