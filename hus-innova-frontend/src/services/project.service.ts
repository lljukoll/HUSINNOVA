import api from '@/lib/axios';
import type { PaginatedResponse } from '@/types/api.types';
import type { Project, LogbookEntry, LogbookEntryFormData } from '@/types/project.types';

export const projectService = {
  list(params: Record<string, string | number> = {}) {
    return api.get<PaginatedResponse<Project>>('/v1/projects', { params }).then(res => res.data);
  },

  get(id: number) {
    return api.get<{ data: Project }>(`/v1/projects/${id}`).then(res => res.data.data);
  },

  create(proposalId: number) {
    return api.post<{ data: Project }>('/v1/projects', { proposal_id: proposalId }).then(res => res.data.data);
  },

  updateProgress(id: number, progressState: string) {
    return api.patch<{ data: Project }>(`/v1/projects/${id}/progress`, { progress_state: progressState }).then(res => res.data.data);
  },

  addMember(projectId: number, userId: number, role = 'co_creator') {
    return api.post(`/v1/projects/${projectId}/members`, { user_id: userId, role });
  },

  removeMember(projectId: number, userId: number) {
    return api.delete(`/v1/projects/${projectId}/members/${userId}`);
  },

  // Logbook
  getLogbook(projectId: number, params: Record<string, string | number> = {}) {
    return api.get<PaginatedResponse<LogbookEntry>>(`/v1/projects/${projectId}/logbook`, { params }).then(res => res.data);
  },

  createLogbookEntry(projectId: number, data: LogbookEntryFormData) {
    const formData = new FormData();
    formData.append('activity_type_id', String(data.activity_type_id));
    formData.append('content', data.content);

    if (data.pilot_objective) formData.append('pilot_objective', data.pilot_objective);
    if (data.pilot_variables) formData.append('pilot_variables', data.pilot_variables);
    if (data.pilot_execution_period) formData.append('pilot_execution_period', data.pilot_execution_period);
    if (data.pilot_preliminary_result) formData.append('pilot_preliminary_result', data.pilot_preliminary_result);
    if (data.pilot_evidence_description) formData.append('pilot_evidence_description', data.pilot_evidence_description);

    if (data.stakeholder_groups) {
      data.stakeholder_groups.forEach((sg, i) => {
        formData.append(`stakeholder_groups[${i}][id]`, String(sg.id));
        formData.append(`stakeholder_groups[${i}][description]`, sg.description);
      });
    }

    if (data.files) {
      data.files.forEach((file) => formData.append('files[]', file));
    }

    return api.post<{ data: LogbookEntry }>(`/v1/projects/${projectId}/logbook`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data.data);
  },

  deleteLogbookEntry(projectId: number, entryId: number) {
    return api.delete(`/v1/projects/${projectId}/logbook/${entryId}`);
  },

  // Self-evaluation (public value matrix)
  getSelfEvaluation(projectId: number) {
    return api.get<SelfEvaluationResponse>(`/v1/projects/${projectId}/self-evaluation`).then(res => res.data);
  },

  saveSelfEvaluation(projectId: number, scores: Record<string, { score: number; justification: string }>) {
    return api.post<{ data: SelfEvaluationData }>(`/v1/projects/${projectId}/self-evaluation`, { scores }).then(res => res.data.data);
  },
};

export interface SelfEvaluationData {
  id: number;
  scores: Record<string, { score: number; justification: string }>;
  criteria: Record<string, string>;
  evaluated_by: string | null;
  updated_at: string | null;
}

export interface SelfEvaluationResponse {
  data: SelfEvaluationData | null;
  proposal_matrix: Record<string, number>; // only keys the leader filled, value 1-5
  criteria: Record<string, string>;        // label per key
}
