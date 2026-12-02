import api from '@/lib/axios';
import type { Checklist, ChecklistFormData } from '@/types/checklist.types';

export const checklistService = {
  list(projectId: number) {
    return api.get<{ data: Checklist[] }>(`/v1/projects/${projectId}/checklists`).then(res => res.data.data);
  },

  get(projectId: number, checklistId: number) {
    return api.get<{ data: Checklist }>(`/v1/projects/${projectId}/checklists/${checklistId}`).then(res => res.data.data);
  },

  create(projectId: number, data: ChecklistFormData) {
    return api.post<{ data: Checklist }>(`/v1/projects/${projectId}/checklists`, data).then(res => res.data.data);
  },

  update(projectId: number, checklistId: number, data: ChecklistFormData) {
    return api.put<{ data: Checklist }>(`/v1/projects/${projectId}/checklists/${checklistId}`, data).then(res => res.data.data);
  },

  returnForAdjustments(projectId: number, checklistId: number, reason: string) {
    return api.post<{ data: Checklist }>(`/v1/projects/${projectId}/checklists/${checklistId}/return`, { reason }).then(res => res.data.data);
  },

  resubmit(projectId: number, checklistId: number) {
    return api.post<{ data: Checklist }>(`/v1/projects/${projectId}/checklists/${checklistId}/resubmit`).then(res => res.data.data);
  },
};
