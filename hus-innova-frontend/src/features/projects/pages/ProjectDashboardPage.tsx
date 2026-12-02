import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, Users, BookOpen, ChevronRight, Plus, Trash2, Paperclip, Clock, FileCheck, ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useProject, useUpdateProgress, useLogbook, useDeleteLogbookEntry } from '@/hooks/useProjects';
import { ProgressTracker } from '../components/ProgressTracker';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useAuthStore } from '@/stores/authStore';
import { ROUTES } from '@/config/routes';
import { PROJECT_PHASES } from '@/config/constants';
import { formatDateTime } from '@/lib/utils';
import { LogbookEntryForm } from '../components/LogbookEntryForm';
import { SelfEvaluationSection } from '../components/SelfEvaluationSection';

export function ProjectDashboardPage() {
  const { projectId } = useParams();
  const id = Number(projectId);
  const user = useAuthStore((s) => s.user);
  const [showEntryForm, setShowEntryForm] = useState(false);

  const { data: project, isLoading } = useProject(id);
  const { data: logbookData } = useLogbook(id);
  const progressMutation = useUpdateProgress();
  const deleteEntryMutation = useDeleteLogbookEntry();

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!project) {
    return (
      <div className="text-center py-16">
        <p className="text-[hsl(var(--muted-foreground))]">Proyecto no encontrado.</p>
        <Link to={ROUTES.PROJECTS} className="text-sm text-[hsl(var(--primary))] hover:underline mt-2 inline-block">Volver</Link>
      </div>
    );
  }

  const isLeader = project.members?.some((m) => m.user_id === user?.id && m.role === 'leader');
  const isMember = project.members?.some((m) => m.user_id === user?.id);
  const userRoles = user?.roles.map((r) => r.slug) ?? [];
  const isProfessional = userRoles.includes('admin') || userRoles.includes('innovation_professional');
  const nextPhase = PROJECT_PHASES.find((p) => p.order === project.progress_order + 1);
  const canAdvance = isLeader && nextPhase;

  const handleAdvance = () => {
    if (!nextPhase) return;
    progressMutation.mutate(
      { id: project.id, state: nextPhase.key },
      {
        onSuccess: () => toast.success(`Proyecto avanzado a: ${nextPhase.label}`),
        onError: () => toast.error('Error al avanzar el proyecto'),
      }
    );
  };

  const handleDeleteEntry = (entryId: number) => {
    if (!confirm('¿Eliminar esta entrada de bitácora?')) return;
    deleteEntryMutation.mutate(
      { projectId: project.id, entryId },
      {
        onSuccess: () => toast.success('Entrada eliminada'),
        onError: () => toast.error('Error al eliminar'),
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <Link to={ROUTES.PROJECTS} className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] mt-0.5">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">{project.name}</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Propuesta: {project.proposal?.title}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <ProgressTracker currentOrder={project.progress_order} />
          {canAdvance && (
            <button
              onClick={handleAdvance}
              disabled={progressMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50 shrink-0"
            >
              Avanzar a {nextPhase.label}
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Bitácora del Proyecto
            </h2>
            {isMember && (
              <button
                onClick={() => setShowEntryForm(!showEntryForm)}
                className="flex items-center gap-2 px-3 py-1.5 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90"
              >
                <Plus className="w-4 h-4" />
                Nueva Entrada
              </button>
            )}
          </div>

          {showEntryForm && (
            <LogbookEntryForm
              projectId={project.id}
              onClose={() => setShowEntryForm(false)}
            />
          )}

          {!logbookData?.data.length ? (
            <div className="text-center py-8 bg-white rounded-lg border border-[hsl(var(--border))]">
              <BookOpen className="w-10 h-10 mx-auto text-[hsl(var(--muted-foreground))] mb-2" />
              <p className="text-sm text-[hsl(var(--muted-foreground))]">No hay entradas en la bitácora aún.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {logbookData.data.map((entry) => (
                <div key={entry.id} className="bg-white rounded-lg border border-[hsl(var(--border))] p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {entry.activity_type && (
                        <span className="px-2 py-0.5 bg-[hsl(var(--muted))] rounded text-xs font-medium">
                          {entry.activity_type.name}
                        </span>
                      )}
                      <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(entry.created_at)}
                      </span>
                    </div>
                    {(entry.author?.id === user?.id || isLeader) && (
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-1 rounded hover:bg-red-50 text-[hsl(var(--muted-foreground))] hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm font-medium mb-1">{entry.author?.full_name}</p>
                  <p className="text-sm text-[hsl(var(--foreground))] whitespace-pre-wrap">{entry.content}</p>

                  {entry.pilot_objective && (
                    <div className="mt-3 p-3 bg-[hsl(var(--muted))] rounded-lg text-xs space-y-1">
                      <p><strong>Objetivo piloto:</strong> {entry.pilot_objective}</p>
                      {entry.pilot_variables && <p><strong>Variables:</strong> {entry.pilot_variables}</p>}
                      {entry.pilot_execution_period && <p><strong>Período:</strong> {entry.pilot_execution_period}</p>}
                      {entry.pilot_preliminary_result && <p><strong>Resultado:</strong> {entry.pilot_preliminary_result}</p>}
                    </div>
                  )}

                  {entry.files && entry.files.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {entry.files.map((f) => (
                        <a
                          key={f.id}
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-2 py-1 bg-[hsl(var(--muted))] rounded text-xs hover:bg-blue-50"
                        >
                          <Paperclip className="w-3 h-3" />
                          {f.original_name}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-3">
              <Users className="w-4 h-4" />
              Equipo ({(project.members?.length ?? 0) + (project.accepted_invitations?.length ?? 0)})
            </h3>
            <div className="space-y-3">
              {project.members?.map((member) => (
                <div key={member.id} className="flex items-center gap-3">
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.full_name}
                      className="w-8 h-8 rounded-full object-cover border border-[hsl(var(--border))]"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary))/15] flex items-center justify-center text-xs font-semibold text-[hsl(var(--primary))]">
                      {member.full_name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{member.full_name}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">
                      {member.role === 'leader' ? 'Líder del proyecto' : 'Co-creador'}
                    </p>
                  </div>
                </div>
              ))}
              {project.accepted_invitations?.map((inv: { email: string; talent_profile: string | null }, i: number) => (
                <div key={`inv-${i}`} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-xs font-semibold text-green-700">
                    {inv.email[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{inv.email}</p>
                    <p className="text-xs text-green-600 font-medium">
                      {inv.talent_profile ?? 'Colaborador'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
            <h3 className="text-sm font-semibold mb-3">Módulos</h3>
            <div className="space-y-2">
              {/* Reporte de Validación: professionals always; team members only after Finalizado */}
              {(isProfessional || (isMember && project.progress_order >= 4)) ? (
                <Link
                  to={`/projects/${project.id}/validation-report`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-[hsl(var(--muted))] transition-colors"
                >
                  <FileCheck className="w-4 h-4 text-[hsl(var(--primary))]" />
                  Reporte de Validación
                </Link>
              ) : (
                <div
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[hsl(var(--muted-foreground))] opacity-60 cursor-not-allowed"
                  title="Disponible cuando el proyecto esté en estado Finalizado"
                >
                  <FileCheck className="w-4 h-4" />
                  Reporte de Validación
                  <span className="ml-auto text-[10px] uppercase tracking-wide">Bloqueado</span>
                </div>
              )}
              {(isProfessional || isLeader) && project.progress_order >= 4 && (
                <Link
                  to={`/projects/${project.id}/checklist`}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-[hsl(var(--muted))] transition-colors"
                >
                  <ClipboardCheck className="w-4 h-4 text-[hsl(var(--primary))]" />
                  Lista de Chequeo
                </Link>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
            <h3 className="text-sm font-semibold mb-3">Información</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[hsl(var(--muted-foreground))]">Estado</span>
                <span className="font-medium">{project.progress_label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--muted-foreground))]">Entradas</span>
                <span className="font-medium">{logbookData?.data.length ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[hsl(var(--muted-foreground))]">Creado</span>
                <span className="font-medium">{formatDateTime(project.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Self-evaluation only shows after project is finished (progress_order >= 4) */}
      {project.progress_order >= 4 && (
        <SelfEvaluationSection
          projectId={project.id}
          isLeader={isLeader ?? false}
        />
      )}
    </div>
  );
}
