export const ROLES = {
  ADMIN: 'ADMIN',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  TEAM_HEAD: 'TEAM_HEAD',
  DEVELOPER: 'DEVELOPER',
  CLIENT: 'CLIENT',
};

export const ROLE_HOME_PATHS = {
  ADMIN: '/admin',
  PROJECT_MANAGER: '/manager',
  TEAM_HEAD: '/team-head',
  DEVELOPER: '/developer',
  CLIENT: '/client',
};

export const ROLE_LABELS = {
  ADMIN: 'Administrator',
  PROJECT_MANAGER: 'Project Manager',
  TEAM_HEAD: 'Team Head',
  DEVELOPER: 'Developer',
  CLIENT: 'Client',
};

export function getHomePathForRole(role) {
  return ROLE_HOME_PATHS[role] || '/login';
}
