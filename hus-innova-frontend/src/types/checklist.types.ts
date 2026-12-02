export interface ChecklistCriterion {
  id: number;
  name: string;
  description: string | null;
}

export interface ChecklistItem {
  id: number;
  criterion: ChecklistCriterion;
  is_compliant: boolean;
  observations: string | null;
}

export interface AdjustmentLog {
  id: number;
  returned_by: { id: number; name: string } | null;
  reason: string;
  returned_at: string;
  resubmitted_at: string | null;
}

export interface Checklist {
  id: number;
  project_id: number;
  overall_status: { value: string; label: string };
  reviewer: { id: number; name: string } | null;
  reviewed_at: string | null;
  items: ChecklistItem[];
  adjustment_logs?: AdjustmentLog[];
  created_at: string;
  updated_at: string;
}

export interface ChecklistFormData {
  items: {
    checklist_criterion_id: number;
    is_compliant: boolean;
    observations: string | null;
  }[];
}
