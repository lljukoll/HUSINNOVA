import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import {
  ArrowLeft, AlertTriangle, Star, CheckCircle2, UserX,
  FileText, TrendingUp, TrendingDown, Minus, ExternalLink,
  ClipboardList, Clock, RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { useEvaluation, useDeclareConflict, useSaveScores, useCompleteEvaluation, useReactivateEvaluation } from '@/hooks/useEvaluations';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ROUTES } from '@/config/routes';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

const SCALE_LABELS: Record<number, string> = {
  1: 'Totalmente en desacuerdo',
  2: 'En desacuerdo',
  3: 'Ni de acuerdo ni en desacuerdo',
  4: 'De acuerdo',
  5: 'Totalmente de acuerdo',
};

const TRAFFIC_COLORS: Record<string, string> = {
  green:  'bg-green-100 text-green-800 border-green-300',
  yellow: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  red:    'bg-red-100 text-red-800 border-red-300',
};

function ScoreSelector({
  value,
  onChange,
  descriptors,
}: {
  value: number;
  onChange: (v: number) => void;
  descriptors: Record<string, string> | null;
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-10 h-10 rounded-full border-2 text-sm font-bold transition-colors ${
              value === n
                ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-white'
                : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))]'
            }`}
            title={SCALE_LABELS[n]}
          >
            {n}
          </button>
        ))}
      </div>
      {value > 0 && (
        <div className="bg-[hsl(var(--primary)/0.06)] border border-[hsl(var(--primary)/0.2)] rounded-lg px-3 py-2">
          <p className="text-xs font-medium text-[hsl(var(--primary))] mb-0.5">{SCALE_LABELS[value]}</p>
          {descriptors?.[value] && (
            <p className="text-xs text-[hsl(var(--foreground))]">{descriptors[value]}</p>
          )}
        </div>
      )}
    </div>
  );
}

const SELF_EVAL_SCORE_COLORS: Record<number, string> = {
  1: 'bg-red-100 text-red-700 border-red-200',
  2: 'bg-orange-100 text-orange-700 border-orange-200',
  3: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  4: 'bg-blue-100 text-blue-700 border-blue-200',
  5: 'bg-green-100 text-green-700 border-green-200',
};

function ScoreCell({ score, highlight = false }: { score: number | null; highlight?: boolean }) {
  if (score === null || score === undefined) {
    return <span className="text-xs text-[hsl(var(--muted-foreground))]">—</span>;
  }
  return (
    <span
      className={cn(
        'inline-block px-2 py-0.5 rounded-full text-xs font-bold border',
        SELF_EVAL_SCORE_COLORS[score] ?? 'bg-gray-100 text-gray-600 border-gray-200',
        highlight && 'ring-2 ring-offset-1 ring-[hsl(var(--primary)/0.4)]',
      )}
    >
      {score}/5
    </span>
  );
}

function ScoreReadOnly({
  value,
  descriptors,
}: {
  value: number;
  descriptors: Record<string, string> | null;
}) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
              value === n
                ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-white'
                : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))]'
            }`}
          >
            {n}
          </div>
        ))}
      </div>
      {value > 0 && descriptors?.[value] && (
        <p className="text-xs text-[hsl(var(--muted-foreground))] italic">{descriptors[value]}</p>
      )}
    </div>
  );
}

export function EvaluationFormPage() {
  const { evaluationId } = useParams();
  const id = Number(evaluationId);
  const user = useAuthStore((s) => s.user);

  const { data, isLoading } = useEvaluation(id);
  const evaluation = data?.data;
  const rubricCriteria = data?.rubric_criteria ?? [];
  const validationReport = data?.validation_report ?? null;
  const selfEvaluation = data?.self_evaluation ?? null;

  const conflictMutation = useDeclareConflict();
  const scoresMutation = useSaveScores();
  const completeMutation = useCompleteEvaluation();
  const reactivateMutation = useReactivateEvaluation();

  const [showConflictForm, setShowConflictForm] = useState(false);
  const [conflictReason, setConflictReason] = useState('');
  const [scores, setScores] = useState<Record<number, { score: number; comments: string }>>({});

  useEffect(() => {
    if (evaluation?.scores && evaluation.scores.length > 0) {
      const init: Record<number, { score: number; comments: string }> = {};
      evaluation.scores.forEach((s) => {
        init[s.rubric_criterion_id] = { score: s.score, comments: s.comments ?? '' };
      });
      setScores(init);
    }
  }, [evaluation?.id]);

  const userRoles = user?.roles?.map((r: { slug: string }) => r.slug) ?? [];
  const viewerIsOriginalEvaluator = evaluation?.evaluator?.id === user?.id;
  const viewerIsDelegate = evaluation?.delegated_to?.id === user?.id;
  // El evaluador original que declaró conflicto queda inhabilitado de esta evaluación
  // aunque el status quede "in_progress" porque se delegó a Control Interno.
  const viewerDeclaredConflict =
    evaluation?.conflict_of_interest === true
    && viewerIsOriginalEvaluator
    && !viewerIsDelegate;

  const isMyEvaluation = (viewerIsOriginalEvaluator || viewerIsDelegate) && !viewerDeclaredConflict;

  const isExpired = evaluation?.status === 'expired';
  const canReactivate =
    isExpired &&
    (userRoles.includes('admin') || userRoles.includes('innovation_professional'));

  const canEvaluate = isMyEvaluation
    && evaluation?.status !== 'completed'
    && evaluation?.status !== 'blocked'
    && evaluation?.status !== 'expired';

  const handleSaveScores = () => {
    const payload = rubricCriteria.map((c) => ({
      rubric_criterion_id: c.id,
      score: scores[c.id]?.score ?? 0,
      comments: scores[c.id]?.comments || undefined,
    })).filter((s) => s.score > 0);

    if (payload.length === 0) {
      toast.error('Ingresa al menos un puntaje');
      return;
    }

    scoresMutation.mutate({ id, scores: payload }, {
      onSuccess: () => toast.success('Puntajes guardados'),
      onError: () => toast.error('Error al guardar puntajes'),
    });
  };

  const handleComplete = () => {
    const allScored = rubricCriteria.every((c) => (scores[c.id]?.score ?? 0) > 0);
    if (!allScored) {
      toast.error('Debes evaluar todos los criterios antes de completar');
      return;
    }
    if (!confirm('¿Completar la evaluación? Esta acción no se puede deshacer.')) return;

    const payload = rubricCriteria.map((c) => ({
      rubric_criterion_id: c.id,
      score: scores[c.id]?.score ?? 0,
      comments: scores[c.id]?.comments || undefined,
    }));

    scoresMutation.mutate({ id, scores: payload }, {
      onSuccess: () => {
        completeMutation.mutate(id, {
          onSuccess: () => toast.success('Evaluación completada exitosamente'),
          onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al completar'),
        });
      },
    });
  };

  const handleReactivate = () => {
    const input = prompt('Días hábiles para el nuevo plazo:', '5');
    if (input === null) return;
    const extendDays = Number(input);
    if (!Number.isInteger(extendDays) || extendDays < 1 || extendDays > 30) {
      toast.error('Ingresa un número entero entre 1 y 30');
      return;
    }
    reactivateMutation.mutate({ id, extendDays }, {
      onSuccess: () => toast.success(`Evaluación reactivada — nuevo plazo de ${extendDays} día(s) hábiles`),
      onError: (err: any) => toast.error(err?.response?.data?.message ?? 'No se pudo reactivar la evaluación'),
    });
  };

  const handleConflict = () => {
    if (conflictReason.trim().length < 20) {
      toast.error('La justificación debe tener al menos 20 caracteres');
      return;
    }
    conflictMutation.mutate({ id, reason: conflictReason }, {
      onSuccess: () => {
        toast.success('Conflicto de interés declarado');
        setShowConflictForm(false);
      },
      onError: () => toast.error('Error al declarar conflicto'),
    });
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!evaluation) {
    return (
      <div className="text-center py-16">
        <p className="text-[hsl(var(--muted-foreground))]">Evaluación no encontrada.</p>
        <Link to={ROUTES.EVALUATIONS} className="text-sm text-[hsl(var(--primary))] hover:underline mt-2 inline-block">
          Volver a evaluaciones
        </Link>
      </div>
    );
  }

  const previewScore = rubricCriteria.length > 0
    ? rubricCriteria.reduce((acc, c) => {
        const s = scores[c.id]?.score ?? 0;
        return acc + (s * c.weight_percent / 5);
      }, 0)
    : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-start gap-3">
        <Link to={ROUTES.EVALUATIONS} className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] mt-0.5">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{evaluation.project?.name}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">{evaluation.project?.proposal_title}</p>
        </div>
        <div className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
          evaluation.status === 'completed'  ? 'bg-green-50 text-green-700' :
          evaluation.status === 'blocked'    ? 'bg-red-50 text-red-700' :
          evaluation.status === 'expired'    ? 'bg-orange-50 text-orange-700 border border-orange-200' :
          evaluation.status === 'in_progress'? 'bg-blue-50 text-blue-700' :
          'bg-yellow-50 text-yellow-700'
        }`}>
          {evaluation.status_label}
        </div>
      </div>

      <div className="bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] p-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-[hsl(var(--muted-foreground))]">Evaluador</p>
          <p className="font-medium">{evaluation.evaluator?.name ?? '—'}</p>
        </div>
        {evaluation.delegated_to && (
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">Delegado a</p>
            <p className="font-medium">{evaluation.delegated_to.name}</p>
          </div>
        )}
        {evaluation.sla_deadline && (
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">Vence</p>
            <p className={`font-medium ${evaluation.sla_breached ? 'text-red-600' : ''}`}>
              {formatDate(evaluation.sla_deadline)}
              {evaluation.sla_breached && ' (vencido)'}
            </p>
          </div>
        )}
        {evaluation.final_score !== null && (
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">Puntaje Final</p>
            <p className="text-xl font-bold text-[hsl(var(--primary))]">{evaluation.final_score.toFixed(1)} / 100</p>
          </div>
        )}
        {evaluation.completed_at && (
          <div>
            <p className="text-[hsl(var(--muted-foreground))]">Completada</p>
            <p className="font-medium">{formatDate(evaluation.completed_at)}</p>
          </div>
        )}
      </div>

      {evaluation.status === 'blocked' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-700">Conflicto de Interés Declarado</p>
            <p className="text-sm text-red-600 mt-1">{evaluation.conflict_reason}</p>
          </div>
        </div>
      )}

      {isExpired && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex gap-3 items-start">
          <Clock className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-orange-800">Plazo de evaluación vencido</p>
            <p className="text-sm text-orange-700 mt-1">
              {evaluation.sla_deadline && (
                <>El plazo se cumplió el <strong>{formatDate(evaluation.sla_deadline)}</strong>. </>
              )}
              La evaluación quedó deshabilitada y no puede modificarse hasta que el profesional de innovación
              o un administrador la reactive con un nuevo plazo.
            </p>
            {canReactivate && (
              <button
                onClick={handleReactivate}
                disabled={reactivateMutation.isPending}
                className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${reactivateMutation.isPending ? 'animate-spin' : ''}`} />
                {reactivateMutation.isPending ? 'Reactivando...' : 'Reactivar evaluación'}
              </button>
            )}
            {!canReactivate && (
              <p className="text-xs text-orange-600 mt-2 italic">
                Solicita la reactivación al equipo de innovación.
              </p>
            )}
          </div>
        </div>
      )}

      {viewerDeclaredConflict && evaluation.status !== 'blocked' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-700">Te declaraste en conflicto de interés</p>
            <p className="text-sm text-red-600 mt-1">
              {evaluation.conflict_reason
                ? evaluation.conflict_reason
                : 'Ya no puedes evaluar este proyecto.'}
            </p>
            {evaluation.delegated_to && (
              <p className="text-xs text-red-600 mt-2">
                La evaluación fue asumida por <strong>{evaluation.delegated_to.name}</strong>.
              </p>
            )}
          </div>
        </div>
      )}

      {canEvaluate && !showConflictForm && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowConflictForm(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
          >
            <UserX className="w-4 h-4" /> Declarar Conflicto de Interés
          </button>
        </div>
      )}

      {showConflictForm && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-5">
          <h3 className="font-semibold text-red-700 mb-1">Declarar Conflicto de Interés</h3>
          <p className="text-xs text-red-600 mb-3">
            Al confirmar, serás bloqueado de esta evaluación y el Jefe de Control Interno asumirá tu lugar automáticamente.
          </p>
          <textarea
            value={conflictReason}
            onChange={(e) => setConflictReason(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-300 bg-white"
            placeholder="Explica el motivo del conflicto de interés (mínimo 20 caracteres)..."
          />
          <div className="flex justify-end gap-2 mt-3">
            <button onClick={() => setShowConflictForm(false)} className="px-3 py-1.5 text-sm border border-[hsl(var(--border))] rounded-lg hover:bg-[hsl(var(--muted))]">
              Cancelar
            </button>
            <button
              onClick={handleConflict}
              disabled={conflictMutation.isPending}
              className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
            >
              {conflictMutation.isPending ? 'Enviando...' : 'Confirmar'}
            </button>
          </div>
        </div>
      )}

      {validationReport && evaluation.status !== 'blocked' && !viewerDeclaredConflict && !isExpired && (
        <div className="bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <FileText className="w-5 h-5 text-[hsl(var(--primary))]" />
              Reporte de Validación del Proyecto
            </h2>
            {validationReport.traffic_light && (
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${TRAFFIC_COLORS[validationReport.traffic_light.value] ?? 'bg-gray-100 text-gray-700 border-gray-300'}`}>
                {validationReport.traffic_light.label}
              </span>
            )}
          </div>

          {validationReport.summary && (
            <p className="text-sm text-[hsl(var(--foreground))] mb-4 leading-relaxed">
              {validationReport.summary}
            </p>
          )}

          {validationReport.indicators.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wide mb-2">
                Indicadores de Impacto
              </p>
              <div className="rounded-lg border border-[hsl(var(--border))] overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[hsl(var(--muted)/0.5)] border-b border-[hsl(var(--border))]">
                      <th className="text-left px-4 py-2 font-medium text-[hsl(var(--muted-foreground))]">Indicador</th>
                      <th className="text-center px-3 py-2 font-medium text-[hsl(var(--muted-foreground))]">Antes</th>
                      <th className="text-center px-3 py-2 font-medium text-[hsl(var(--muted-foreground))]">Después</th>
                      <th className="text-center px-3 py-2 font-medium text-[hsl(var(--muted-foreground))]">Variación</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[hsl(var(--border))]">
                    {validationReport.indicators.map((ind, i) => {
                      const hasBoth = ind.pre_value !== null && ind.post_value !== null;
                      const diff = hasBoth ? ind.post_value! - ind.pre_value! : null;
                      const absDiff = diff !== null ? Math.abs(diff) : null;
                      const pct = (diff !== null && ind.pre_value !== null && ind.pre_value !== 0)
                        ? (Math.abs(diff) / Math.abs(ind.pre_value)) * 100
                        : null;
                      const isUp = diff !== null && diff > 0;
                      const isSame = diff !== null && Math.abs(diff) < 0.0001;
                      return (
                        <tr key={i} className="hover:bg-[hsl(var(--muted)/0.3)]">
                          <td className="px-4 py-2 font-medium">{ind.indicator_name}</td>
                          <td className="px-3 py-2 text-center text-[hsl(var(--muted-foreground))]">
                            {ind.pre_value ?? '—'} {ind.unit ?? ''}
                          </td>
                          <td className="px-3 py-2 text-center font-semibold">
                            {ind.post_value ?? '—'} {ind.unit ?? ''}
                          </td>
                          <td className="px-3 py-2 text-center">
                            {diff === null ? (
                              <span className="text-[hsl(var(--muted-foreground))] text-xs">—</span>
                            ) : isSame ? (
                              <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-600 text-xs font-semibold">
                                <Minus className="w-3.5 h-3.5" />
                                Sin cambio
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold ${
                                  isUp
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-rose-200 bg-rose-50 text-rose-700'
                                }`}
                                title={isUp
                                  ? `Aumentó ${absDiff!.toFixed(2)} ${ind.unit ?? ''}`
                                  : `Disminuyó ${absDiff!.toFixed(2)} ${ind.unit ?? ''}`}
                              >
                                {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                                <span>
                                  {absDiff!.toFixed(1)} {isUp ? 'más' : 'menos'}
                                </span>
                                {pct !== null && Number.isFinite(pct) && pct < 10000 && (
                                  <span className="opacity-75 font-medium">({pct.toFixed(1)}%)</span>
                                )}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {validationReport.final_report_file && (
            <a
              href={validationReport.final_report_file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))] transition-colors"
            >
              <FileText className="w-4 h-4 text-[hsl(var(--primary))]" />
              {validationReport.final_report_file.original_name}
              <ExternalLink className="w-3.5 h-3.5 text-[hsl(var(--muted-foreground))]" />
            </a>
          )}

          {validationReport.indicators.length === 0 && !validationReport.summary && !validationReport.final_report_file && (
            <p className="text-sm text-[hsl(var(--muted-foreground))]">No hay datos de validación registrados.</p>
          )}
        </div>
      )}

      {/* Self-evaluation: read-only for evaluator */}
      {selfEvaluation && evaluation.status !== 'blocked' && !viewerDeclaredConflict && !isExpired && (
        <div className="bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-semibold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[hsl(var(--primary))]" />
              Autoevaluación — Matriz de Valor Público
            </h2>
            {selfEvaluation.data?.evaluated_by && (
              <span className="text-xs text-[hsl(var(--muted-foreground))]">
                Diligenciada por <strong className="text-[hsl(var(--foreground))]">{selfEvaluation.data.evaluated_by}</strong>
              </span>
            )}
          </div>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
            Comparativo entre la matriz que el equipo declaró en la propuesta y la autoevaluación que el líder
            registró al cerrar el proyecto. Te ayuda a contrastar la promesa inicial con el resultado percibido.
          </p>

          {selfEvaluation.data === null ? (
            <p className="text-sm text-[hsl(var(--muted-foreground))] py-3 text-center bg-[hsl(var(--muted)/0.4)] rounded-lg">
              El líder aún no ha completado la autoevaluación. Sólo se muestra la matriz original de la propuesta.
            </p>
          ) : null}

          {Object.keys(selfEvaluation.proposal_matrix).length > 0 && (
            <div className="rounded-lg border border-[hsl(var(--border))] overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[hsl(var(--muted)/0.5)] border-b border-[hsl(var(--border))]">
                    <th className="text-left px-4 py-2 font-medium text-[hsl(var(--muted-foreground))]">Dimensión</th>
                    <th className="text-center px-3 py-2 font-medium text-[hsl(var(--muted-foreground))]">En la propuesta</th>
                    <th className="text-center px-3 py-2 font-medium text-[hsl(var(--muted-foreground))]">Autoevaluación</th>
                    <th className="text-left px-4 py-2 font-medium text-[hsl(var(--muted-foreground))]">Justificación del líder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--border))]">
                  {Object.entries(selfEvaluation.proposal_matrix).map(([key, originalScore]) => {
                    const entry = selfEvaluation.data?.scores?.[key];
                    const selfScore = entry?.score ?? null;
                    const delta = selfScore !== null ? selfScore - originalScore : null;
                    const label = selfEvaluation.criteria[key] ?? key;
                    return (
                      <tr key={key} className="hover:bg-[hsl(var(--muted)/0.3)]">
                        <td className="px-4 py-2 font-medium align-top">{label}</td>
                        <td className="px-3 py-2 text-center align-top">
                          <ScoreCell score={originalScore} />
                        </td>
                        <td className="px-3 py-2 text-center align-top">
                          {selfScore !== null ? (
                            <div className="inline-flex flex-col items-center gap-1">
                              <ScoreCell score={selfScore} highlight />
                              {delta !== null && delta !== 0 && (
                                <span className={`text-[10px] font-semibold ${delta > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                  {delta > 0 ? '+' : ''}{delta} vs. propuesta
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-[hsl(var(--muted-foreground))]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-xs text-[hsl(var(--foreground))] italic align-top">
                          {entry?.justification ? `"${entry.justification}"` : <span className="text-[hsl(var(--muted-foreground))] not-italic">Sin justificación</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {rubricCriteria.length > 0 && evaluation.status !== 'blocked' && !viewerDeclaredConflict && !isExpired && (
        <div className="bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] p-5">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-semibold flex items-center gap-2">
              <Star className="w-5 h-5 text-[hsl(var(--primary))]" />
              Rúbrica de Evaluación
            </h2>
            {canEvaluate && (
              <span className="text-sm text-[hsl(var(--muted-foreground))]">
                Puntaje estimado: <strong className="text-[hsl(var(--primary))]">{previewScore.toFixed(1)}</strong> / 100
              </span>
            )}
            {evaluation.status === 'completed' && (
              <span className="text-sm font-bold text-green-700">
                Puntaje final: {evaluation.final_score?.toFixed(1)} / 100
              </span>
            )}
          </div>

          <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
            Consulta la siguiente tabla para entender cómo calificar cada criterio según la escala de 1 a 5.
          </p>

          <div className="mb-6 overflow-x-auto rounded-lg border border-[hsl(var(--border))]">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-[hsl(var(--muted)/0.6)]">
                  <th className="text-left px-3 py-2 font-semibold border-r border-[hsl(var(--border))] w-48">
                    Rúbrica
                  </th>
                  <th className="text-center px-2 py-2 font-semibold border-r border-[hsl(var(--border))] w-10">
                    Nivel
                  </th>
                  {rubricCriteria.map((c) => (
                    <th key={c.id} className="text-left px-3 py-2 font-semibold border-r border-[hsl(var(--border))] last:border-r-0 min-w-[160px]">
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <tr key={n} className="align-top">
                    <td className="px-3 py-2 font-medium border-r border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.3)]">
                      {SCALE_LABELS[n]}
                    </td>
                    <td className="px-2 py-2 text-center font-bold border-r border-[hsl(var(--border))]">
                      {n}
                    </td>
                    {rubricCriteria.map((c) => (
                      <td key={c.id} className="px-3 py-2 text-[hsl(var(--foreground))] border-r border-[hsl(var(--border))] last:border-r-0 leading-snug">
                        {c.score_descriptors?.[n] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-[hsl(var(--muted)/0.6)] font-semibold">
                  <td className="px-3 py-2 border-r border-[hsl(var(--border))]" colSpan={2}>
                    Peso 100%
                  </td>
                  {rubricCriteria.map((c) => (
                    <td key={c.id} className="px-3 py-2 text-center border-r border-[hsl(var(--border))] last:border-r-0">
                      {c.weight_percent}%
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-7">
            {rubricCriteria.map((criterion) => {
              const scored = scores[criterion.id];
              const readOnly = !canEvaluate;

              return (
                <div key={criterion.id} className="pb-7 border-b border-[hsl(var(--border))] last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <h3 className="font-semibold text-base">{criterion.name}</h3>
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{criterion.description}</p>
                    </div>
                    <span className="shrink-0 px-2 py-1 bg-[hsl(var(--muted))] rounded text-xs font-medium text-[hsl(var(--muted-foreground))]">
                      {criterion.weight_percent}%
                    </span>
                  </div>

                  {readOnly ? (
                    <div className="space-y-2">
                      <ScoreReadOnly value={scored?.score ?? 0} descriptors={criterion.score_descriptors} />
                      {scored?.comments && (
                        <p className="text-xs text-[hsl(var(--muted-foreground))] italic mt-1">"{scored.comments}"</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <ScoreSelector
                        value={scores[criterion.id]?.score ?? 0}
                        onChange={(v) => setScores({ ...scores, [criterion.id]: { ...(scores[criterion.id] ?? { comments: '' }), score: v } })}
                        descriptors={criterion.score_descriptors}
                      />
                      <textarea
                        value={scores[criterion.id]?.comments ?? ''}
                        onChange={(e) => setScores({ ...scores, [criterion.id]: { ...(scores[criterion.id] ?? { score: 0 }), comments: e.target.value } })}
                        rows={2}
                        className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                        placeholder="Comentario u observación (opcional)..."
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {canEvaluate && (
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={handleSaveScores}
                disabled={scoresMutation.isPending || completeMutation.isPending}
                className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))] disabled:opacity-50"
              >
                {scoresMutation.isPending ? 'Guardando...' : 'Guardar borrador'}
              </button>
              <button
                onClick={handleComplete}
                disabled={scoresMutation.isPending || completeMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                {completeMutation.isPending ? 'Completando...' : 'Completar Evaluación'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
