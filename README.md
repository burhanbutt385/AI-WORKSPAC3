# AI Workspace — AI-Powered Software House Project & Team Management Platform

**AI Workspace** is a full-stack Software Design and Architecture (SDA) web application built with **React + Vite**, **Node.js + Express (strict MVC)**, **Supabase PostgreSQL + Auth + Storage + RLS**, and the **Google Gemini API (`@google/genai`)**.

## Core Features
- **Five Role-Scoped Workspaces**: `ADMIN`, `PROJECT_MANAGER`, `TEAM_HEAD`, `DEVELOPER`, and `CLIENT`, each with a dedicated layout and backend RBAC enforcement.
- **Multi-Company Isolation**: `company_id` scoping enforced in backend models/middleware and PostgreSQL Row Level Security (RLS) policies.
- **Client & Requirement Intake**: Structured requirement submission, clarification workflows, file attachments, and change request management.
- **Gemini AI Automation**:
  - Structured requirement analysis (objectives, modules, tasks, skills, risks, phases).
  - Editable task plans requiring explicit Project Manager approval before ticket creation.
  - AI team and developer workload recommendations.
  - Change-request schedule/dependency impact analysis.
  - Database-aware conversational AI Assistant powered by controlled Gemini Function Calling (`@google/genai`).
- **Kanban & Two-Level Review Workflow**: `BACKLOG → TODO → IN_PROGRESS → IN_REVIEW → DONE` with Level 1 (Team Head) and Level 2 (Project Manager) review gates and deterministic project progress calculation.
- **Analytics & Reports**: Live PostgreSQL KPIs, Recharts visualizations, CSV/PDF exports, and AI executive summaries.

## Documentation Index
- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [System Architecture & UML Diagrams](docs/ARCHITECTURE.md)
- [Strict MVC Structure](docs/MVC_STRUCTURE.md)
- [Supabase Database & ER Diagram](docs/DATABASE.md)
- [REST API Reference](docs/API.md)
- [Gemini AI Integration](docs/GEMINI_AI.md)
- [User Roles & Permissions](docs/USER_ROLES.md)
- [Setup & Installation Guide](docs/SETUP.md)
- [Testing & Verification](docs/TESTING.md)
