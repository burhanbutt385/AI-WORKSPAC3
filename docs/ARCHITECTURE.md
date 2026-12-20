# System Architecture & UML Diagrams

## 1. Layered Architecture

```mermaid
flowchart TD
    SPA["React SPA (Vite + Tailwind + Context)"] -->|"Axios + Bearer JWT"| Router["Express REST Router (/api/*)"]
    Router --> Middleware["Auth, RBAC, Company Scope, Zod Validation, Rate Limiter"]
    Middleware --> Controllers["MVC Controllers"]
    Controllers --> Models["MVC Models (Supabase PostgreSQL)"]
    Controllers --> Services["Domain & AI Services (GeminiService, ReportService, ProgressService, NotificationService)"]
    Services --> Gemini["Google Gemini API (@google/genai)"]
    Services --> Models
    Models --> Supabase[("Supabase PostgreSQL + RLS + Storage")]
```

## 2. Use Case Diagram

```mermaid
flowchart LR
    Admin(["Admin"]) --> UC1["Manage Users, Teams & Company Settings"]
    Admin --> UC2["View Organization Analytics & Audit Logs"]
    PM(["Project Manager"]) --> UC3["Review Client Requirements & Change Requests"]
    PM --> UC4["Analyze Requirements with Gemini & Approve Task Plans"]
    PM --> UC5["Manage Projects, Teams, Milestones & Level 2 Approvals"]
    Head(["Team Head"]) --> UC6["Distribute Tickets & Monitor Team Workload"]
    Head --> UC7["Perform Level 1 Work Reviews"]
    Dev(["Developer"]) --> UC8["Update Tickets, Log Daily Progress & Submit Evidence"]
    Client(["Client"]) --> UC9["Submit Requirements, Change Requests & Track Progress"]
```

## 3. Core Domain Class Diagram

```mermaid
classDiagram
    class Company {
        +UUID id
        +String name
        +String slug
        +String status
    }
    class Profile {
        +UUID id
        +UUID company_id
        +String full_name
        +String role
        +String[] skills
    }
    class Team {
        +UUID id
        +UUID team_head_id
        +String name
        +String specialization
    }
    class Project {
        +UUID id
        +UUID client_id
        +UUID manager_id
        +String status
        +Numeric progress_percentage
    }
    class Requirement {
        +UUID id
        +String title
        +String status
        +JSONB ai_analysis
    }
    class Ticket {
        +UUID id
        +UUID project_id
        +UUID team_id
        +UUID assigned_to
        +String status
        +String priority
    }
    class Review {
        +UUID id
        +UUID ticket_id
        +Int review_level
        +String decision
    }
    Company "1" --> "*" Profile
    Company "1" --> "*" Team
    Company "1" --> "*" Project
    Project "*" -- "*" Team
    Project "1" --> "*" Requirement
    Project "1" --> "*" Ticket
    Ticket "1" --> "*" Review
```

## 4. Sequence Diagram — AI Requirement Analysis & Manager Approval

```mermaid
sequenceDiagram
    actor Client
    actor PM as Project Manager
    participant API as Express Controller
    participant Gemini as GeminiService (@google/genai)
    participant DB as Supabase PostgreSQL

    Client->>API: POST /api/requirements
    API->>DB: Insert requirement (SUBMITTED)
    PM->>API: POST /api/ai/analyze-requirement
    API->>Gemini: generateContent (structured JSON schema)
    Gemini-->>API: Modules, tasks, skills, risks
    API->>DB: Save proposal to requirements.ai_analysis
    API-->>PM: Return editable task plan (no tickets created yet)
    PM->>API: POST /api/requirements/:id/approve-plan
    API->>DB: Create approved tickets & update progress
    API-->>PM: 201 Created
```

## 5. Sequence Diagram — Two-Level Ticket Review

```mermaid
sequenceDiagram
    actor Dev as Developer
    actor Head as Team Head
    actor PM as Project Manager
    participant API as ReviewController
    participant DB as Supabase PostgreSQL

    Dev->>API: POST /api/reviews/submit
    API->>DB: Create Level 1 review (PENDING) + Ticket IN_REVIEW
    Head->>API: PATCH /api/reviews/:id/decide (APPROVED, requireManagerApproval=true)
    API->>DB: Update Level 1 APPROVED + Create Level 2 review (PENDING)
    PM->>API: PATCH /api/reviews/:id/decide (APPROVED)
    API->>DB: Update Level 2 APPROVED + Ticket DONE + Recalculate Project Progress
```
