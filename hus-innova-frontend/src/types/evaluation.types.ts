export type EvaluationStatus = 'pending' | 'in_progress' | 'completed' | 'blocked' | 'delegated' | 'expired';

export interface EvaluationScore {
  rubric_criterion_id: number;
  criterion_name: string;
  criterion_description: string;
  proposal_field: string | null;
  weight_percent: number;
  score: number;
  comments: string | null;
}

export interface Evaluation {
  id: number;
  status: EvaluationStatus;
  status_label: string;
  conflict_of_interest: boolean;
  conflict_reason: string | null;
  is_blocked: boolean;
  final_score: number | null;
  sla_deadline: string | null;
  sla_breached: boolean;
  assigned_at: string | null;
  completed_at: string | null;
  created_at: string;
  project?: {
    id: number;
    name: string;
    progress_label: string;
    proposal_title: string | null;
    proposal_matrix: {
      public_matrix_efficiency: number | null;
      public_matrix_user_experience: number | null;
      public_matrix_cost_effectiveness: number | null;
      public_matrix_social_appropriation: number | null;
      public_matrix_scalability: number | null;
    } | null;
  };
  evaluator?: {
    id: number;
    name: string;
    email: string;
  };
  delegated_to?: {
    id: number;
    name: string;
    email: string;
  } | null;
  scores?: EvaluationScore[];
}

export interface ValidationIndicator {
  indicator_name: string;
  pre_value: number | null;
  post_value: number | null;
  unit: string | null;
}

export interface ValidationReportSummary {
  traffic_light: { value: string; label: string } | null;
  summary: string | null;
  submitted_at: string | null;
  final_report_file: { url: string; original_name: string } | null;
  indicators: ValidationIndicator[];
}

export interface SelfEvaluationSummary {
  data: {
    id: number;
    scores: Record<string, { score: number; justification: string }>;
    evaluated_by: string | null;
    updated_at: string | null;
  } | null;
  proposal_matrix: Record<string, number>;
  criteria: Record<string, string>;
}

export interface RubricCriterion {
  id: number;
  name: string;
  slug: string;
  description: string;
  proposal_field: string | null;
  weight_percent: number;
  sort_order: number;
  score_descriptors: Record<string, string> | null;
}

export interface RankingEntry {
  rank_position: number;
  average_score: number;
  project: {
    id: number;
    name: string;
    proposal_title: string | null;
  };
}

export interface Evaluator {
  id: number;
  name: string;
  email: string;
}
