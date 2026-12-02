export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export const APP_NAME = 'HUS INNOVA';
export const APP_SUBTITLE = 'Lab de Soluciones';

export const USER_ROLES = {
  ADMIN: 'admin',
  INNOVATION_PROFESSIONAL: 'innovation_professional',
  COMMITTEE_EVALUATOR: 'committee_evaluator',
  INTERNAL_CONTROL_CHIEF: 'internal_control_chief',
  GENERAL_USER: 'general_user',
} as const;

export const PROJECT_PHASES = [
  { key: 'team_formed',  label: 'Equipo Conformado', order: 1 },
  { key: 'prototyping',  label: 'Prototipado',       order: 2 },
  { key: 'validation',   label: 'Validación',        order: 3 },
  { key: 'finished',     label: 'Finalizado',        order: 4 },
] as const;

export const PROPOSAL_STATUSES = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  UNDER_REVIEW: 'under_review',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  IN_PROGRESS: 'in_progress',
  PROTOTYPING: 'prototyping',
  VALIDATION: 'validation',
  FINISHED: 'finished',
  IN_CHECKLIST: 'in_checklist',
  IN_ADJUSTMENTS: 'in_adjustments',
  IN_EVALUATION: 'in_evaluation',
  EVALUATED: 'evaluated',
  RECOGNIZED: 'recognized',
} as const;

export const PROPOSAL_STATUS_LABELS: Record<string, string> = {
  draft: 'Borrador',
  submitted: 'Enviada',
  under_review: 'En Revisión',
  accepted: 'Aceptada',
  rejected: 'Rechazada',
  in_progress: 'En Progreso',
  prototyping: 'Prototipado',
  validation: 'Validación',
  finished: 'Finalizado',
  in_checklist: 'En Checklist',
  in_adjustments: 'En Ajustes',
  in_evaluation: 'En Evaluación',
  evaluated: 'Evaluada',
  recognized: 'Reconocida',
};
