import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { projectService } from '@/services/project.service';
import type { LogbookEntryFormData } from '@/types/project.types';

const PROJECTS_KEY = ['projects'];

export function useProjects(params: Record<string, string | number> = {}) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, params],
    queryFn: () => projectService.list(params),
  });
}

export function useProject(id: number) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, id],
    queryFn: () => projectService.get(id),
    enabled: !!id,
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (proposalId: number) => projectService.create(proposalId),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

export function useUpdateProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, state }: { id: number; state: string }) =>
      projectService.updateProgress(id, state),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

export function useAddMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, userId, role }: { projectId: number; userId: number; role?: string }) =>
      projectService.addMember(projectId, userId, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

export function useRemoveMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, userId }: { projectId: number; userId: number }) =>
      projectService.removeMember(projectId, userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

// Logbook hooks
export function useLogbook(projectId: number, params: Record<string, string | number> = {}) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, projectId, 'logbook', params],
    queryFn: () => projectService.getLogbook(projectId, params),
    enabled: !!projectId,
  });
}

export function useCreateLogbookEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: number; data: LogbookEntryFormData }) =>
      projectService.createLogbookEntry(projectId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

export function useDeleteLogbookEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, entryId }: { projectId: number; entryId: number }) =>
      projectService.deleteLogbookEntry(projectId, entryId),
    onSuccess: () => qc.invalidateQueries({ queryKey: PROJECTS_KEY }),
  });
}

// Self-evaluation hooks
export function useSelfEvaluation(projectId: number) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, projectId, 'self-evaluation'],
    queryFn: () => projectService.getSelfEvaluation(projectId),
    enabled: !!projectId,
  });
}


export function useSaveSelfEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, scores }: {
      projectId: number;
      scores: Record<string, { score: number; justification: string }>;
    }) => projectService.saveSelfEvaluation(projectId, scores),
    onSuccess: (_data, { projectId }) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, projectId, 'self-evaluation'] });
    },
  });
}
