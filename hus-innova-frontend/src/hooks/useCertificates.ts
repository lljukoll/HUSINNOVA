import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import certificateService from '@/services/certificate.service';
import type { GenerateCertificatesPayload } from '@/types/certificate.types';

const STALE = { staleTime: 1000 * 60 };

export const useCertificates = () =>
  useQuery({
    queryKey: ['certificates'],
    queryFn: certificateService.list,
    ...STALE,
  });

export const useCertificate = (id: number) =>
  useQuery({
    queryKey: ['certificates', id],
    queryFn: () => certificateService.get(id),
    enabled: !!id,
    ...STALE,
  });

export const useEligibleProjects = () =>
  useQuery({
    queryKey: ['certificates', 'eligible-projects'],
    queryFn: certificateService.eligibleProjects,
    ...STALE,
  });

export const useGenerateCertificates = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, payload }: { projectId: number; payload: GenerateCertificatesPayload }) =>
      certificateService.generate(projectId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['certificates'] });
    },
  });
};
