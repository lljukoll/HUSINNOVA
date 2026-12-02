import api from '@/lib/axios';
import type { Evaluation, RankingEntry, Evaluator, RubricCriterion, ValidationReportSummary, SelfEvaluationSummary } from '@/types/evaluation.types';
import type { PaginatedResponse } from '@/types/api.types';

export const evaluationService = {
  list(params?: { per_page?: number }) {
    return api.get<PaginatedResponse<Evaluation>>('/v1/evaluations', { params })
      .then(res => res.data);
  },

  get(id: number) {
    return api.get<{
      data: Evaluation;
      rubric_criteria: RubricCriterion[];
      validation_report: ValidationReportSummary | null;
      self_evaluation: SelfEvaluationSummary | null;
    }>(`/v1/evaluations/${id}`)
      .then(res => res.data);
  },

  assign(projectId: number, evaluatorUserId: number) {
    return api.post<{ data: Evaluation }>(`/v1/projects/${projectId}/evaluations/assign`, {
      evaluator_user_id: evaluatorUserId,
    }).then(res => res.data.data);
  },

  declareConflict(id: number, reason: string) {
    return api.post<{ data: Evaluation }>(`/v1/evaluations/${id}/conflict`, { reason })
      .then(res => res.data.data);
  },

  saveScores(id: number, scores: { rubric_criterion_id: number; score: number; comments?: string }[]) {
    return api.post<{ data: Evaluation }>(`/v1/evaluations/${id}/scores`, { scores })
      .then(res => res.data.data);
  },

  complete(id: number) {
    return api.post<{ data: Evaluation }>(`/v1/evaluations/${id}/complete`)
      .then(res => res.data.data);
  },

  delegate(id: number, delegateToUserId: number) {
    return api.post<{ data: Evaluation }>(`/v1/evaluations/${id}/delegate`, {
      delegate_to_user_id: delegateToUserId,
    }).then(res => res.data.data);
  },

  reactivate(id: number, extendDays?: number) {
    return api.post<{ data: Evaluation }>(`/v1/evaluations/${id}/reactivate`, {
      extend_days: extendDays,
    }).then(res => res.data.data);
  },

  getRanking(year?: number) {
    return api.get<{ year: number; rankings: RankingEntry[] }>('/v1/ranking', { params: { year } })
      .then(res => res.data);
  },

  calculateRanking(year?: number) {
    return api.post<{ year: number; rankings: RankingEntry[] }>('/v1/ranking/calculate', { year })
      .then(res => res.data);
  },

  getEvaluators() {
    return api.get<Evaluator[]>('/v1/ranking/evaluators')
      .then(res => res.data);
  },
};
