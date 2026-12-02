import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { proposalService } from '@/services/proposal.service';
import type { ProposalFilters, ProposalFormData } from '@/types/proposal.types';

const PROPOSALS_KEY = ['proposals'];

export function useProposals(filters: ProposalFilters = {}) {
  return useQuery({
    queryKey: [...PROPOSALS_KEY, filters],
    queryFn: () => proposalService.list(filters),
  });
}

export function useProposal(id: number) {
  return useQuery({
    queryKey: [...PROPOSALS_KEY, id],
    queryFn: () => proposalService.get(id),
    enabled: !!id,
  });
}

export function useCreateProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProposalFormData) => proposalService.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROPOSALS_KEY }),
  });
}

export function useUpdateProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ProposalFormData> }) =>
      proposalService.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROPOSALS_KEY }),
  });
}

export function useDeleteProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => proposalService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROPOSALS_KEY }),
  });
}

export function useSubmitProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => proposalService.submit(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROPOSALS_KEY }),
  });
}

export function useTransitionProposal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      proposalService.transition(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROPOSALS_KEY }),
  });
}

export function useRejectWithChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: {
      id: number;
      payload: {
        rejection_reason: string;
        rejection_checklist: { criterion_id: number; criterion_name: string; is_compliant: boolean; observations: string | null }[];
      };
    }) => proposalService.rejectWithChecklist(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROPOSALS_KEY }),
  });
}
