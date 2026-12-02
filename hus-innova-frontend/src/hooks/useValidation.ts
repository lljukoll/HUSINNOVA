import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { validationService } from '@/services/validation.service';
import type { ValidationReportFormData } from '@/types/validation.types';

const PROJECTS_KEY = ['projects'];

export function useValidationReport(projectId: number) {
  return useQuery({
    queryKey: [...PROJECTS_KEY, projectId, 'validation-report'],
    queryFn: () => validationService.get(projectId),
    enabled: !!projectId,
    retry: (failureCount, error: { response?: { status?: number } }) => {
      if (error?.response?.status === 404) return false;
      return failureCount < 2;
    },
  });
}

export function useCreateValidationReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: number; data: ValidationReportFormData }) =>
      validationService.create(projectId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, variables.projectId, 'validation-report'] });
    },
  });
}

export function useUpdateValidationReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, data }: { projectId: number; data: ValidationReportFormData }) =>
      validationService.update(projectId, data),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, variables.projectId, 'validation-report'] });
    },
  });
}

export function useSubmitValidationReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (projectId: number) => validationService.submit(projectId),
    onSuccess: (_data, projectId) => {
      qc.invalidateQueries({ queryKey: [...PROJECTS_KEY, projectId, 'validation-report'] });
    },
  });
}
