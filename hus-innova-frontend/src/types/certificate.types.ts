export interface Certificate {
  id: number;
  project_id: number;
  user_id: number;
  signed_by_director: string;
  signed_by_research_subdirector: string;
  issued_at: string;
  sent_at: string | null;
  created_at: string;

  project?: {
    id: number;
    name: string;
    proposal_title: string | null;
    final_score: number | null;
    year?: number;
    rank_position?: number | null;
    team_members?: { id: number; name: string; position: string | null; role_label: string }[];
  };

  user?: {
    id: number;
    name: string;
    email: string;
    position: string | null;
    role_label: string;
  };
}

export interface EligibleProject {
  id: number;
  name: string;
  proposal_title: string | null;
  final_score: number | null;
  rank_position: number;
  year: number;
  members_count: number;
  certificates_count: number;
  certificates_pending: number;
  year_pending_evaluations: number;
  year_evaluations_completed: boolean;
}

export interface GenerateCertificatesPayload {
  signed_by_director: string;
  signed_by_research_subdirector: string;
}
