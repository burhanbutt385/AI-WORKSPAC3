# Project Overview

## 1. Introduction
Software houses frequently coordinate multiple clients, parallel projects, cross-functional engineering teams, and multi-stage quality reviews. **AI Workspace** centralizes these workflows into a single platform where **Google Gemini AI** accelerates requirement analysis, task decomposition, and progress reporting while preserving strict human governance and role-based security.

## 2. Objectives
- Enforce clean **Model–View–Controller (MVC)** separation between React views, Express routes/middleware/controllers, and Supabase data models/services.
- Automate requirement breakdown and team matching without bypassing manager or team head approvals.
- Guarantee **multi-company** and **client-level** isolation through both API authorization middleware and PostgreSQL Row Level Security (RLS).
- Provide real-time delivery telemetry derived exclusively from persisted ticket, review, and progress records.

## 3. Technology Stack
- **Frontend**: React 18, Vite, React Router DOM, Tailwind CSS, Axios, React Context API, Lucide React, Recharts, React Hook Form, Zod, jsPDF.
- **Backend**: Node.js, Express.js (ES Modules), Zod, Helmet, CORS, Express Rate Limit, Multer.
- **Database & Auth**: Supabase PostgreSQL, Supabase Auth (JWT), Supabase Storage, SQL Migrations, Row Level Security.
- **AI Engine**: Google Gemini API via `@google/genai` (configurable Flash-class model, default `gemini-3.8-flash`).
