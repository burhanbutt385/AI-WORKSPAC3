/**
 * System user roles and hierarchy constants.
 */
export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  TEAM_HEAD: 'TEAM_HEAD',
  DEVELOPER: 'DEVELOPER',
  CLIENT: 'CLIENT',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

export const INTERNAL_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.PROJECT_MANAGER,
  ROLES.TEAM_HEAD,
  ROLES.DEVELOPER,
]);

export const MANAGEMENT_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.PROJECT_MANAGER,
]);
