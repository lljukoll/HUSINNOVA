import api from '@/lib/axios';
import type { Certificate, EligibleProject, GenerateCertificatesPayload } from '@/types/certificate.types';
import type { PaginatedResponse } from '@/types/api.types';

const certificateService = {
  list: async (): Promise<PaginatedResponse<Certificate>> => {
    const { data } = await api.get('/v1/certificates', { params: { per_page: 100 } });
    return data;
  },

  get: async (id: number): Promise<Certificate> => {
    const { data } = await api.get(`/v1/certificates/${id}`);
    return data.data;
  },

  eligibleProjects: async (): Promise<EligibleProject[]> => {
    const { data } = await api.get('/v1/certificates/eligible-projects');
    return data.data;
  },

  generate: async (projectId: number, payload: GenerateCertificatesPayload): Promise<{ message: string; count: number }> => {
    const { data } = await api.post(`/v1/projects/${projectId}/certificates/generate`, payload);
    return data;
  },
};

export default certificateService;
