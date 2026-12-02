export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',

  DASHBOARD: '/',

  PROPOSALS: '/proposals',
  PROPOSAL_CREATE: '/proposals/create',
  PROPOSAL_DETAIL: '/proposals/:proposalId',
  PROPOSAL_BROWSE: '/proposals/browse',

  PROJECTS: '/projects',
  PROJECT_DASHBOARD: '/projects/:projectId',
  PROJECT_TIMELINE: '/projects/:projectId/timeline',
  PROJECT_TEAM: '/projects/:projectId/team',
  PROJECT_SETTINGS: '/projects/:projectId/settings',
  VALIDATION_REPORT: '/projects/:projectId/validation-report',
  CHECKLIST: '/projects/:projectId/checklist',

  INVITATION: '/invitations/:token',

  EVALUATIONS: '/evaluations',
  EVALUATION_FORM: '/evaluations/:proposalId',
  RANKING: '/evaluations/ranking',
  CERTIFICATES: '/evaluations/certificates',
  EVALUATION_DASHBOARD: '/evaluations/dashboard',

  USERS: '/admin/users',
  PROFILE: '/profile',
} as const;
