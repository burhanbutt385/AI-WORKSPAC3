# Gemini AI Integration (`@google/genai`)

## 1. Architecture & Security
- SDK: Official `@google/genai` JavaScript SDK (`backend/src/config/gemini.js`, `backend/src/services/GeminiService.js`).
- Model Configuration (`.env`):
  - `GEMINI_API_KEY` (backend only, never exposed to frontend)
  - `GEMINI_MODEL=gemini-3.8-flash` (configurable Flash-class model; `gemini-3.6-flash` and `gemini-3.5-flash-lite` also supported)
  - `GEMINI_MAX_OUTPUT_TOKENS=4096`
  - `GEMINI_TEMPERATURE=0.3`
- Rate Limiting: `/api/ai/*` is protected by `aiRateLimiter` in addition to global API rate limiting.

## 2. Structured Output Capabilities
1. **Requirement Analysis (`POST /api/ai/analyze-requirement`)**: Produces JSON matching `REQUIREMENT_ANALYSIS_SCHEMA` (objectives, functional/non-functional requirements, modules, tasks, skills, dependencies, risks, phases). Results are saved to `requirements.ai_analysis` for Project Manager editing and explicit approval via `POST /api/requirements/:id/approve-plan`.
2. **Task Distribution Recommendations (`POST /api/ai/recommend-teams`)**: Matches tasks against live teams and developers' skills/workload.
3. **Change Request Impact (`POST /api/ai/analyze-change-impact`)**: Evaluates schedule delay, impacted modules/tickets, and workload risk.

## 3. Controlled Function Calling (`AiToolExecutor.js`)
Gemini Assistant chat (`POST /api/ai/chat`) attaches 8 read-only function declarations:
- `getProjectSummary`
- `getProjectTickets`
- `getTeamWorkload`
- `getDeveloperTasks`
- `getOverdueTickets`
- `getPendingApprovals`
- `getProjectRequirements`
- `getProjectProgress`

Before any database query executes, `AiToolExecutor` validates arguments with Zod and enforces `req.user.company_id`, `req.user.role`, `req.user.client_id`, and project membership. Arbitrary SQL execution and automatic ticket approval are strictly prohibited.

## 4. Error Resilience
`GeminiService.mapGeminiError` cleanly handles invalid API keys (`502 AI_AUTH_ERROR`), quota limits (`429 AI_QUOTA_EXCEEDED`), unavailable models (`502 AI_MODEL_UNAVAILABLE`), request timeouts (`504 AI_TIMEOUT`), and malformed JSON (`502 AI_INVALID_RESPONSE`).
