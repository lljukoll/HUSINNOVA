import api from '@/lib/axios';
import type { ValidationReport, ValidationReportFormData } from '@/types/validation.types';

export const validationService = {
  get(projectId: number) {
    return api.get<{ data: ValidationReport }>(`/v1/projects/${projectId}/validation-report`).then(res => res.data.data);
  },

  create(projectId: number, data: ValidationReportFormData) {
    const formData = new FormData();
    formData.append('traffic_light', data.traffic_light);
    formData.append('summary', data.summary);

    if (data.final_report) {
      formData.append('final_report', data.final_report);
    }

    data.indicators.forEach((ind, i) => {
      formData.append(`indicators[${i}][indicator_name]`, ind.indicator_name);
      formData.append(`indicators[${i}][pre_value]`, String(ind.pre_value));
      formData.append(`indicators[${i}][post_value]`, String(ind.post_value));
      formData.append(`indicators[${i}][unit]`, ind.unit);
    });

    return api.post<{ data: ValidationReport }>(`/v1/projects/${projectId}/validation-report`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data.data);
  },

  update(projectId: number, data: ValidationReportFormData) {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('traffic_light', data.traffic_light);
    formData.append('summary', data.summary);

    if (data.final_report) {
      formData.append('final_report', data.final_report);
    }

    data.indicators.forEach((ind, i) => {
      formData.append(`indicators[${i}][indicator_name]`, ind.indicator_name);
      formData.append(`indicators[${i}][pre_value]`, String(ind.pre_value));
      formData.append(`indicators[${i}][post_value]`, String(ind.post_value));
      formData.append(`indicators[${i}][unit]`, ind.unit);
    });

    return api.post<{ data: ValidationReport }>(`/v1/projects/${projectId}/validation-report`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(res => res.data.data);
  },

  submit(projectId: number) {
    return api.post<{ data: ValidationReport }>(`/v1/projects/${projectId}/validation-report/submit`).then(res => res.data.data);
  },
};
