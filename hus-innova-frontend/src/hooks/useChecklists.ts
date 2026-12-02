import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { checklistService } from '@/services/checklist.service';
import type { ChecklistFormData } from '@/types/checklist.types';

const PROJECTS_KEY = ['projects'];

export function useChecklists(projectId: number) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, projectId, 'checklists'],
    queryFn: () => checklistService.list(projectId),
    enabled: !!projectId,
  });
}

export function useChecklist(projectId: number, checklistId: number) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, projectId, 'checklists', checklistId],
    queryFn: () => checklistService.get(projectId, checklistId),
    enabled: !!projectId && !!checklistId,
  });
}

export function useCreateChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: number; data: ChecklistFormData }) =>
      checklistService.create(projectId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, variables.projectId, 'checklists'] });
    },
  });
}

export function useUpdateChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, checklistId, data }: { projectId: number; checklistId: number; data: ChecklistFormData }) =>
      checklistService.update(projectId, checklistId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, variables.projectId, 'checklists'] });
    },
  });
}

export function useReturnChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, checklistId, reason }: { projectId: number; checklistId: number; reason: string }) =>
      checklistService.returnForAdjustments(projectId, checklistId, reason),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, variables.projectId, 'checklists'] });
    },
  });
}

export function useResubmitChecklist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, checklistId }: { projectId: number; checklistId: number }) =>
      checklistService.resubmit(projectId, checklistId),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, variables.projectId, 'checklists'] });
    },
  });
}
