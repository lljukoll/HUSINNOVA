import api from '@/lib/axios';
import type { PaginatedResponse } from '@/types/api.types';
import type { Proposal, ProposalFormData, ProposalFilters } from '@/types/proposal.types';

export const proposalService = {
  list(filters: ProposalFilters = {}) {
    return api.get<PaginatedResponse<Proposal>>('/v1/proposals', { params: filters })
      .then(res => res.data);
  },

  get(id: number) {
    return api.get<{ data: Proposal }>(`/v1/proposals/${id}`)
      .then(res => res.data.data);
  },

  create(data: ProposalFormData) {
    return api.post<{ data: Proposal }>('/v1/proposals', data)
      .then(res => res.data.data);
  },

  update(id: number, data: Partial<ProposalFormData>) {
    return api.put<{ data: Proposal }>(`/v1/proposals/${id}`, data)
      .then(res => res.data.data);
  },

  delete(id: number) {
    return api.delete(`/v1/proposals/${id}`);
  },

  submit(id: number) {
    return api.post<{ data: Proposal }>(`/v1/proposals/${id}/submit`)
      .then(res => res.data.data);
  },

  transition(id: number, status: string) {
    return api.post<{ data: Proposal }>(`/v1/proposals/${id}/transition`, { status })
      .then(res => res.data.data);
  },

  rejectWithChecklist(id: number, payload: {
    rejection_reason: string;
    rejection_checklist: { criterion_id: number; criterion_name: string; is_compliant: boolean; observations: string | null }[];
  }) {
    return api.post<{ data: Proposal }>(`/v1/proposals/${id}/reject-with-checklist`, payload)
      .then(res => res.data.data);
  },
};
