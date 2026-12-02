import type { CatalogItem } from './api.types';

export interface ProposalObstacle extends CatalogItem {
  justification: string | null;
}

export interface ProposalLeader {
  id: number;
  full_name: string;
  email: string;
}

export interface Proposal {
  id: number;
  uuid: string;
  title: string;
  description: string;
  institutional_email: string;
  proposed_solution: string;
  expected_benefit: string;
  innovation_approach_type: 'new_need' | 'existing_need' | 'improvement';
  innovation_approach_explanation: string | null;
  execution_timeline: string;
  public_value_productivity: string | null;
  public_value_user_experience: string | null;
  public_value_democracy: string | null;
  public_value_results: string | null;
  status: string;
  status_label: string;
  allowed_transitions: string[];
  minimum_requirements_met: boolean;
  submitted_at: string | null;
  accepted_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  rejection_checklist: { criterion_id: number; criterion_name: string; is_compliant: boolean; observations: string | null }[] | null;
  created_at: string;
  updated_at: string;

  leader?: ProposalLeader;
  hospital_process?: CatalogItem;
  value_dimensions?: CatalogItem[];
  innovation_types?: CatalogItem[];
  expected_impacts?: CatalogItem[];
  obstacles?: ProposalObstacle[];
  required_resources?: CatalogItem[];
  talent_profiles?: CatalogItem[];
}

export interface ProposalFormData {
  // Step 1: Basic info
  title: string;
  description: string;
  institutional_email: string;

  // Step 2: Problem & solution
  proposed_solution: string;
  expected_benefit: string;

  // Step 3: Approach
  innovation_approach_type: 'new_need' | 'existing_need' | 'improvement';
  innovation_approach_explanation: string;

  // Step 4: Process & timeline
  hospital_process_id: number | null;
  execution_timeline: string;

  // Step 5: Value dimensions
  value_dimension_ids: number[];

  // Step 6: Innovation types & impacts
  innovation_type_ids: number[];
  expected_impact_ids: number[];

  // Step 7: Obstacles
  obstacle_ids: { id: number; justification: string }[];

  // Step 8: Resources & talent
  required_resource_ids: number[];
  talent_profile_ids: number[];
  talent_profile_invitations: { talent_profile_id: number; email: string }[];

  // Step 9: Public value
  public_value_productivity: string;
  public_value_user_experience: string;
  public_value_democracy: string;
  public_value_results: string;
}

export interface ProposalFilters {
  status?: string;
  search?: string;
  per_page?: number;
  page?: number;
}
