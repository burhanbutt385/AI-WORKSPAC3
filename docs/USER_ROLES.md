# User Roles & RBAC Matrix

| Capability | ADMIN | PROJECT_MANAGER | TEAM_HEAD | DEVELOPER | CLIENT |
|---|---|---|---|---|---|
| Manage Users & Company Settings | Yes | No | No | No | No |
| Create / Edit Teams & Team Heads | Yes | View | Manage Own Members | View | No |
| Manage Clients | Yes | Yes | View | View | Own Profile Only |
| Create / Update Projects & Assign Teams | Yes | Yes | View Assigned | View Assigned | View Own Projects |
| Review & Approve Requirements | Yes | Yes | View | View | Submit & View Own |
| Trigger Gemini Requirement Analysis & Approve Plans | Yes | Yes | No | No | No |
| Create / Assign Tickets | Yes | Yes | Yes | No | No |
| Update Ticket Status (Non-DONE) & Log Progress | Yes | Yes | Yes (Team) | Yes (Assigned) | No |
| Level 1 Review Approval | Yes | Yes | Yes (Team) | No | No |
| Level 2 Final Review & Milestone Approval | Yes | Yes | No | No | No |
| Submit Change Requests | Yes | Yes | No | No | Yes (Own Projects) |
| View Internal Ticket Comments | Yes | Yes | Yes | Yes | **No** |
| Gemini AI Chat Assistant | Scoped | Scoped | Scoped | Scoped | Scoped (Own Data) |
