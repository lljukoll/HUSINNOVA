export interface ProjectMember {
  id: number;
  user_id: number;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: 'leader' | 'co_creator';
  joined_at: string;
}

export interface Project {
  id: number;
  uuid: string;
  name: string;
  slug: string;
  progress_state: string;  // e.g. 'team_formed', 'prototyping', ...
  progress_label: string;
  progress_order: number;
  created_at: string;
  updated_at: string;
  proposal?: {
    id: number;
    uuid: string;
    title: string;
    status: string;
  };
  members?: ProjectMember[];
  accepted_invitations?: { email: string; talent_profile: string | null }[];
  members_count?: number;
  logbook_entries_count?: number;
}

export interface LogbookEntryFile {
  id: number;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  url: string;
  created_at: string;
}

export interface LogbookEntry {
  id: number;
  uuid: string;
  content: string;
  created_at: string;
  updated_at: string;
  author?: { id: number; full_name: string; avatar_url: string | null };
  activity_type?: { id: number; name: string };
  pilot_objective: string | null;
  pilot_variables: string | null;
  pilot_execution_period: string | null;
  pilot_preliminary_result: string | null;
  pilot_evidence_description: string | null;
  stakeholder_groups?: { id: number; name: string; description: string | null }[];
  files?: LogbookEntryFile[];
}

export interface LogbookEntryFormData {
  activity_type_id: number | null;
  content: string;
  pilot_objective?: string;
  pilot_variables?: string;
  pilot_execution_period?: string;
  pilot_preliminary_result?: string;
  pilot_evidence_description?: string;
  stakeholder_groups?: { id: number; description: string }[];
  files?: File[];
}
