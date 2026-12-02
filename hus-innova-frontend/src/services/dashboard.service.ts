import api from '@/lib/axios';

export interface DashboardSummary {
  proposals_count?: number;
  active_projects_count?: number;
  team_members_count?: number;
  evaluations_count: number;
  proposals_by_status?: Record<string, number>;
  projects_by_progress?: Record<string, number>;
  evaluations_by_status?: Record<string, number>;
  user_stats?: { total_users: number } | null;
  teammates_per_project?: { project_id: number; project_name: string; teammates: number }[] | null;
  is_evaluator_only?: boolean;
  completed_count?: number;
  conflict_count?: number;
  pending_count?: number;
}

export const dashboardService = {
  summary() {
    return api.get<DashboardSummary>('/v1/dashboard/summary').then(res => res.data);
  },
};
