import { Link } from 'react-router';
import { ClipboardCheck, Clock, CheckCircle2, UserX, ArrowRight, Users, AlertTriangle, AlarmClockOff } from 'lucide-react';
import { useEvaluations } from '@/hooks/useEvaluations';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { AssignEvaluatorModal } from '../components/AssignEvaluatorModal';
import { useState } from 'react';
import { formatDate } from '@/lib/utils';
import type { Evaluation } from '@/types/evaluation.types';
import type { LucideProps } from 'lucide-react';

type StatusEntry = { Icon: React.ComponentType<LucideProps>; color: string; bg: string; label?: string };

const STATUS_CONFIG: Record<string, StatusEntry> = {
  pending:     { Icon: Clock,           color: 'text-yellow-700',  bg: 'bg-yellow-50' },
  in_progress: { Icon: ClipboardCheck,  color: 'text-blue-700',    bg: 'bg-blue-50' },
  completed:   { Icon: CheckCircle2,    color: 'text-green-700',   bg: 'bg-green-50' },
  blocked:     { Icon: UserX,           color: 'text-red-700',     bg: 'bg-red-50' },
  delegated:   { Icon: Users,           color: 'text-purple-700',  bg: 'bg-purple-50' },
  expired:     { Icon: AlarmClockOff,   color: 'text-orange-700',  bg: 'bg-orange-50', label: 'Vencida' },
  conflict:    { Icon: AlertTriangle,   color: 'text-red-700',     bg: 'bg-red-50',    label: 'Conflicto de interés' },
};

function EvaluationCard({ evaluation, viewerId }: { evaluation: Evaluation; viewerId?: number }) {
  // Si el viewer fue el evaluador original y declaró conflicto, mostrar "Conflicto de interés"
  const viewerDeclaredConflict =
    evaluation.conflict_of_interest === true &&
    evaluation.evaluator?.id === viewerId &&
    evaluation.delegated_to?.id !== viewerId;

  // Visualmente tratamos como vencida cualquier evaluación que: (a) ya esté marcada como expired
  // por el backend, (b) tenga sla_breached=true, o (c) cuya fecha límite ya pasó y no esté
  // completada/bloqueada/delegada. Esto evita que se vean como "Pendiente" hasta que el cron
  // las atrape.
  const deadlinePassed = !!evaluation.sla_deadline
    && new Date(evaluation.sla_deadline).getTime() < Date.now();
  const looksExpired =
    evaluation.status === 'expired'
    || evaluation.sla_breached === true
    || (deadlinePassed && evaluation.status !== 'completed' && evaluation.status !== 'blocked' && evaluation.status !== 'delegated');

  let cfg: StatusEntry;
  let statusLabel: string;
  if (viewerDeclaredConflict) {
    cfg = STATUS_CONFIG.conflict;
    statusLabel = cfg.label!;
  } else if (looksExpired) {
    cfg = STATUS_CONFIG.expired;
    statusLabel = 'Vencida';
  } else {
    cfg = STATUS_CONFIG[evaluation.status] ?? STATUS_CONFIG.pending;
    statusLabel = evaluation.status_label;
  }

  return (
    <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{evaluation.project?.name}</h3>
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 truncate">
            {evaluation.project?.proposal_title}
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${cfg.color} ${cfg.bg}`}>
          <cfg.Icon className="w-4 h-4" />
          {statusLabel}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 text-sm text-[hsl(var(--muted-foreground))]">
        <div className="flex justify-between">
          <span>Evaluador</span>
          <span className="font-medium text-[hsl(var(--foreground))]">{evaluation.evaluator?.name ?? '—'}</span>
        </div>
        {evaluation.final_score !== null && (
          <div className="flex justify-between">
            <span>Puntaje final</span>
            <span className="font-bold text-[hsl(var(--primary))]">{evaluation.final_score.toFixed(1)} / 100</span>
          </div>
        )}
        {evaluation.sla_deadline && evaluation.status !== 'completed' && (
          <div className="flex justify-between">
            <span>Vence</span>
            <span className={evaluation.sla_breached ? 'text-red-600 font-medium' : ''}>
              {formatDate(evaluation.sla_deadline)}
              {evaluation.sla_breached && ' (vencido)'}
            </span>
          </div>
        )}
      </div>

      <Link
        to={`/evaluations/${evaluation.id}`}
        className="mt-4 flex items-center gap-1 text-sm font-medium text-[hsl(var(--primary))] hover:underline"
      >
        Ver evaluación <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}

export function EvaluationsPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useEvaluations();
  const [showAssign, setShowAssign] = useState(false);

  const userRoles = user?.roles?.map((r) => r.slug) ?? [];
  const canAssign = userRoles.includes('admin') || userRoles.includes('innovation_professional');

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  const evaluations = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Evaluaciones</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            {canAssign ? 'Asigna evaluadores y gestiona el proceso de evaluación' : 'Proyectos asignados para tu evaluación'}
          </p>
        </div>
        {canAssign && (
          <button
            onClick={() => setShowAssign(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90"
          >
            <ClipboardCheck className="w-4 h-4" />
            Asignar Evaluación
          </button>
        )}
      </div>

      {canAssign && evaluations.length > 0 && (() => {
        // Misma heurística que en la card: tratamos como vencidas las que ya pasaron de plazo
        // aunque el backend aún las tenga como pending/in_progress (cron no corrió, etc).
        const isExpiredVisually = (e: Evaluation) =>
          e.status === 'expired'
          || e.sla_breached === true
          || (
            !!e.sla_deadline
            && new Date(e.sla_deadline).getTime() < Date.now()
            && e.status !== 'completed'
            && e.status !== 'blocked'
            && e.status !== 'delegated'
          );
        const counts = {
          pending:     evaluations.filter((e) => e.status === 'pending'     && !isExpiredVisually(e)).length,
          in_progress: evaluations.filter((e) => e.status === 'in_progress' && !isExpiredVisually(e)).length,
          completed:   evaluations.filter((e) => e.status === 'completed').length,
          blocked:     evaluations.filter((e) => e.status === 'blocked').length,
          expired:     evaluations.filter(isExpiredVisually).length,
        } as const;
        const cards: Array<{ key: keyof typeof counts; label: string }> = [
          { key: 'pending',     label: 'Pendientes' },
          { key: 'in_progress', label: 'En Progreso' },
          { key: 'completed',   label: 'Completadas' },
          { key: 'expired',     label: 'Vencidas' },
          { key: 'blocked',     label: 'Bloqueadas' },
        ];
        return (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {cards.map(({ key, label }) => {
              const cfg = STATUS_CONFIG[key];
              return (
                <div key={key} className={`rounded-lg p-4 ${cfg.bg}`}>
                  <div className={`flex items-center gap-2 ${cfg.color}`}>
                    <cfg.Icon className="w-4 h-4" />
                    <span className="text-xs font-medium">{label}</span>
                  </div>
                  <p className={`text-2xl font-bold mt-1 ${cfg.color}`}>{counts[key]}</p>
                </div>
              );
            })}
          </div>
        );
      })()}

      {evaluations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border border-[hsl(var(--border))]">
          <ClipboardCheck className="w-12 h-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
          <p className="text-[hsl(var(--muted-foreground))]">
            {canAssign ? 'No hay evaluaciones creadas aún.' : 'No tienes evaluaciones asignadas.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {evaluations.map((ev) => (
            <EvaluationCard key={ev.id} evaluation={ev} viewerId={user?.id} />
          ))}
        </div>
      )}

      {showAssign && <AssignEvaluatorModal onClose={() => setShowAssign(false)} />}
    </div>
  );
}
