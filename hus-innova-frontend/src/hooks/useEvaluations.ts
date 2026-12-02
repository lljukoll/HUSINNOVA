import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { evaluationService } from '@/services/evaluation.service';

export const EVALUATIONS_KEY = ['evaluations'];

export function useEvaluations() {
  return useQuery({
    queryKey: EVALUATIONS_KEY,
    queryFn: () => evaluationService.list(),
  });
}

export function useEvaluation(id: number) {
  return useQuery({
    queryKey: ['evaluation', id],
    queryFn: () => evaluationService.get(id),
    enabled: !!id,
  });
}

const DASHBOARD_KEY = ['dashboard', 'summary'];

export function useAssignEvaluator() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, evaluatorUserId }: { projectId: number; evaluatorUserId: number }) =>
      evaluationService.assign(projectId, evaluatorUserId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: EVALUATIONS_KEY });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useDeclareConflict() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) =>
      evaluationService.declareConflict(id, reason),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: EVALUATIONS_KEY });
      qc.invalidateQueries({ queryKey: ['evaluation', id] });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useSaveScores() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, scores }: { id: number; scores: { rubric_criterion_id: number; score: number; comments?: string }[] }) =>
      evaluationService.saveScores(id, scores),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: EVALUATIONS_KEY });
      qc.invalidateQueries({ queryKey: ['evaluation', id] });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useCompleteEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => evaluationService.complete(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: EVALUATIONS_KEY });
      qc.invalidateQueries({ queryKey: ['evaluation', id] });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useDelegateEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, delegateToUserId }: { id: number; delegateToUserId: number }) =>
      evaluationService.delegate(id, delegateToUserId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: EVALUATIONS_KEY });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useReactivateEvaluation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, extendDays }: { id: number; extendDays?: number }) =>
      evaluationService.reactivate(id, extendDays),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: EVALUATIONS_KEY });
      qc.invalidateQueries({ queryKey: ['evaluation', id] });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useRanking(year?: number) {
  return useQuery({
    queryKey: ['ranking', year],
    queryFn: () => evaluationService.getRanking(year),
  });
}

export function useCalculateRanking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (year?: number) => evaluationService.calculateRanking(year),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ranking'] });
      qc.invalidateQueries({ queryKey: ['certificates'] });
      qc.invalidateQueries({ queryKey: DASHBOARD_KEY });
    },
  });
}

export function useEvaluators() {
  return useQuery({
    queryKey: ['evaluators'],
    queryFn: () => evaluationService.getEvaluators(),
  });
}
