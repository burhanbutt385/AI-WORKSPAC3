import { ROLES } from './roles.js';
import { TICKET_STATUSES } from './statuses.js';

/**
 * Ticket status transition permissions keyed by user role.
 * Enforces that developers cannot self-approve tickets directly to DONE,
 * and Team Heads / PMs govern review transitions.
 */
export const ALLOWED_TICKET_TRANSITIONS_BY_ROLE = Object.freeze({
  [ROLES.ADMIN]: Object.values(TICKET_STATUSES),
  [ROLES.PROJECT_MANAGER]: Object.values(TICKET_STATUSES),
  [ROLES.TEAM_HEAD]: [
    TICKET_STATUSES.BACKLOG,
    TICKET_STATUSES.TODO,
    TICKET_STATUSES.IN_PROGRESS,
    TICKET_STATUSES.IN_REVIEW,
    TICKET_STATUSES.REVISION_REQUIRED,
    TICKET_STATUSES.DONE,
    TICKET_STATUSES.BLOCKED,
  ],
  [ROLES.DEVELOPER]: [
    TICKET_STATUSES.TODO,
    TICKET_STATUSES.IN_PROGRESS,
    TICKET_STATUSES.IN_REVIEW,
    TICKET_STATUSES.BLOCKED,
  ],
  [ROLES.CLIENT]: [],
});
