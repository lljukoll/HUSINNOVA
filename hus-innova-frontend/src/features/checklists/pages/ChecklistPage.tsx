import { useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, CheckCircle2, XCircle, AlertTriangle, Clock, RotateCcw, Send, FileCheck, Info, ShieldAlert, ClipboardCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useChecklists, useCreateChecklist, useUpdateChecklist, useReturnChecklist, useResubmitChecklist } from '@/hooks/useChecklists';
import { useProject } from '@/hooks/useProjects';
import { useValidationReport } from '@/hooks/useValidation';
import { useChecklistCriteria } from '@/hooks/useCatalogs';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDateTime } from '@/lib/utils';
import type { ChecklistFormData } from '@/types/checklist.types';

type Compliance = true | false | null;

export function ChecklistPage() {
  const { projectId } = useParams();
  const id = Number(projectId);
  const user = useAuthStore((s) => s.user);

  const { data: project, isLoading: projectLoading } = useProject(id);
  const { data: checklists, isLoading: checklistsLoading } = useChecklists(id);
  const { data: report } = useValidationReport(id);
  const { data: criteria } = useChecklistCriteria();

  const createMutation = useCreateChecklist();
  const updateMutation = useUpdateChecklist();
  const returnMutation = useReturnChecklist();
  const resubmitMutation = useResubmitChecklist();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [returningId, setReturningId] = useState<number | null>(null);
  const [formItems, setFormItems] = useState<Array<{ checklist_criterion_id: number; is_compliant: Compliance; observations: string | null }>>([]);

  const userRoles = user?.roles.map((r) => r.slug) ?? [];
  const isProfessional = userRoles.includes('admin') || userRoles.includes('innovation_professional');
  const isLeader = project?.members?.some((m) => m.user_id === user?.id && m.role === 'leader');

  const latest = checklists?.[0];
  const latestStatus = latest?.overall_status.value;
  const canAssignToCommittee = latestStatus === 'compliant';

  const startNewChecklist = () => {
    if (!criteria?.length) return;
    setFormItems(criteria.map((c) => ({
      checklist_criterion_id: c.id,
      is_compliant: null,
      observations: null,
    })));
    setEditingId(null);
    setShowForm(true);
  };

  const startEdit = (checklistId: number) => {
    const checklist = checklists?.find((c) => c.id === checklistId);
    if (!checklist) return;
    setFormItems(checklist.items.map((item) => ({
      checklist_criterion_id: item.criterion.id,
      is_compliant: item.is_compliant as Compliance,
      observations: item.observations,
    })));
    setEditingId(checklistId);
    setShowForm(true);
  };

  const setCompliance = (idx: number, value: boolean) => {
    const updated = [...formItems];
    updated[idx] = { ...updated[idx], is_compliant: value };
    setFormItems(updated);
  };

  const updateObservations = (idx: number, value: string) => {
    const updated = [...formItems];
    updated[idx] = { ...updated[idx], observations: value || null };
    setFormItems(updated);
  };

  const hasNonCompliant = formItems.some((i) => i.is_compliant === false);
  const hasIncomplete = formItems.some((i) => i.is_compliant === null);
  const missingObservations = formItems.some((i) => i.is_compliant === false && (!i.observations || !i.observations.trim()));

  const handleSave = () => {
    if (hasIncomplete) {
      toast.error('Marca "Cumple" o "No cumple" en todos los requisitos');
      return;
    }
    if (missingObservations) {
      toast.error('Ingresa observaciones para cada requisito marcado como "No cumple"');
      return;
    }

    const data: ChecklistFormData = {
      items: formItems.map((i) => ({
        checklist_criterion_id: i.checklist_criterion_id,
        is_compliant: i.is_compliant as boolean,
        observations: i.observations,
      })),
    };

    if (editingId) {
      updateMutation.mutate(
        { projectId: id, checklistId: editingId, data },
        {
          onSuccess: () => { toast.success('Checklist actualizado'); setShowForm(false); },
          onError: () => toast.error('Error al actualizar'),
        }
      );
    } else {
      createMutation.mutate(
        { projectId: id, data },
        {
          onSuccess: () => { toast.success('Checklist creado'); setShowForm(false); },
          onError: () => toast.error('Error al crear'),
        }
      );
    }
  };

  const handleReturn = (checklistId: number) => {
    if (!returnReason.trim() || returnReason.length < 10) {
      toast.error('Ingrese una razón de al menos 10 caracteres');
      return;
    }
    returnMutation.mutate(
      { projectId: id, checklistId, reason: returnReason },
      {
        onSuccess: () => {
          toast.success('Devuelto a ajustes. Se notificó al líder del proyecto.');
          setReturningId(null);
          setReturnReason('');
        },
        onError: () => toast.error('Error al devolver'),
      }
    );
  };

  const handleResubmit = (checklistId: number) => {
    resubmitMutation.mutate(
      { projectId: id, checklistId },
      {
        onSuccess: () => toast.success('Reenviado para verificación. Se notificó al profesional de innovación.'),
        onError: () => toast.error('Error al reenviar'),
      }
    );
  };

  if (projectLoading || checklistsLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!project) {
    return (
      <div className="text-center py-16">
        <p className="text-[hsl(var(--muted-foreground))]">Proyecto no encontrado.</p>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-3">
          <button onClick={() => setShowForm(false)} className="p-2 rounded-lg hover:bg-[hsl(var(--muted))]">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">{editingId ? 'Editar' : 'Nueva'} Lista de Chequeo</h1>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">{project.name}</p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2 text-xs text-blue-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Marca cada requisito como <strong>Cumple</strong> o <strong>No cumple</strong>. Los requisitos marcados
            como "No cumple" requieren observaciones y habilitarán la opción de devolver el proyecto a ajustes.
          </p>
        </div>

        <div className="bg-white rounded-lg border border-[hsl(var(--border))] divide-y divide-[hsl(var(--border))]">
          {formItems.map((item, idx) => {
            const criterion = criteria?.find((c) => c.id === item.checklist_criterion_id);
            return (
              <div key={item.checklist_criterion_id} className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{criterion?.name}</p>
                    {criterion?.description && (
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{criterion.description}</p>
                    )}

                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCompliance(idx, true)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          item.is_compliant === true
                            ? 'bg-green-600 text-white border-green-600'
                            : 'border-[hsl(var(--border))] hover:bg-green-50'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Cumple
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompliance(idx, false)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          item.is_compliant === false
                            ? 'bg-red-600 text-white border-red-600'
                            : 'border-[hsl(var(--border))] hover:bg-red-50'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" /> No cumple
                      </button>
                    </div>

                    <textarea
                      value={item.observations ?? ''}
                      onChange={(e) => updateObservations(idx, e.target.value)}
                      placeholder={
                        item.is_compliant === false
                          ? 'Observaciones (requeridas para requisitos no cumplidos)'
                          : 'Observaciones (opcional)'
                      }
                      rows={2}
                      className={`mt-3 w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] ${
                        item.is_compliant === false && (!item.observations || !item.observations.trim())
                          ? 'border-red-300 bg-red-50/30'
                          : 'border-[hsl(var(--border))]'
                      }`}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {hasNonCompliant && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-2 text-xs text-yellow-900">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Hay requisitos marcados como "No cumple". Al guardar, el estado del checklist será <strong>No Conforme</strong>
              y podrás devolver el proyecto a ajustes para que el equipo realice las correcciones.
            </p>
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            onClick={() => setShowForm(false)}
            className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={createMutation.isPending || updateMutation.isPending}
            className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {createMutation.isPending || updateMutation.isPending ? 'Guardando...' : 'Guardar Checklist'}
          </button>
        </div>
      </div>
    );
  }

  const statusIcon = (value: string) => {
    switch (value) {
      case 'compliant': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'non_compliant': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'in_adjustments': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default: return <Clock className="w-5 h-5 text-[hsl(var(--muted-foreground))]" />;
    }
  };

  const statusBg = (value: string) => {
    switch (value) {
      case 'compliant': return 'bg-green-50 border-green-200';
      case 'non_compliant': return 'bg-red-50 border-red-200';
      case 'in_adjustments': return 'bg-yellow-50 border-yellow-200';
      default: return 'bg-[hsl(var(--muted))] border-[hsl(var(--border))]';
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link to={`/projects/${id}`} className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Lista de Chequeo Innovación</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">{project.name}</p>
          </div>
        </div>
        {isProfessional && (
          <button
            onClick={startNewChecklist}
            className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90"
          >
            <ClipboardCheck className="w-4 h-4" />
            {latest ? 'Nueva Revisión' : 'Iniciar Revisión'}
          </button>
        )}
      </div>

      {latest && (
        <div
          className={`rounded-lg border p-3 flex items-start gap-2 text-sm ${
            canAssignToCommittee
              ? 'bg-green-50 border-green-200 text-green-900'
              : latestStatus === 'in_adjustments'
                ? 'bg-yellow-50 border-yellow-200 text-yellow-900'
                : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          {canAssignToCommittee
            ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            : <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />}
          <p>
            {canAssignToCommittee && 'La revisión está conforme. El proyecto puede enviarse al comité evaluador.'}
            {latestStatus === 'in_adjustments' && 'El proyecto está en ajustes. El envío al comité queda bloqueado hasta que el líder reenvíe para verificación.'}
            {latestStatus === 'non_compliant' && 'La revisión tiene requisitos no cumplidos. Devuelve el proyecto a ajustes para que el equipo los corrija.'}
            {latestStatus === 'pending' && 'La revisión está pendiente.'}
          </p>
        </div>
      )}

      {report && (
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-[hsl(var(--primary))]" />
              Reporte de Validación
            </h2>
            <Link
              to={`/projects/${id}/validation-report`}
              className="text-xs text-[hsl(var(--primary))] hover:underline"
            >
              Ver completo →
            </Link>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`w-3 h-3 rounded-full ${
                report.traffic_light?.value === 'green'
                  ? 'bg-green-500'
                  : report.traffic_light?.value === 'yellow'
                    ? 'bg-yellow-400'
                    : 'bg-red-500'
              }`}
            />
            <span className="text-sm font-medium">Semáforo: {report.traffic_light?.label ?? '—'}</span>
            {report.submitted_at && (
              <span className="text-xs text-[hsl(var(--muted-foreground))] ml-auto">
                Enviado {formatDateTime(report.submitted_at)}
              </span>
            )}
          </div>
          {report.summary && (
            <p className="text-sm text-[hsl(var(--foreground))] whitespace-pre-wrap">{report.summary}</p>
          )}
          {report.indicators?.length > 0 && (
            <div className="mt-3 text-xs text-[hsl(var(--muted-foreground))]">
              {report.indicators.length} indicador{report.indicators.length === 1 ? '' : 'es'} registrado{report.indicators.length === 1 ? '' : 's'}
            </div>
          )}
        </div>
      )}

      {!checklists?.length ? (
        <div className="text-center py-16 bg-white rounded-lg border border-[hsl(var(--border))]">
          <AlertTriangle className="w-10 h-10 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
          <p className="text-[hsl(var(--muted-foreground))]">No hay revisiones aún.</p>
          {isProfessional && (
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
              Inicia la primera revisión después de analizar el reporte de validación.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {checklists.map((checklist) => {
            const compliantCount = checklist.items.filter((i) => i.is_compliant).length;
            const nonCompliantItems = checklist.items.filter((i) => !i.is_compliant);
            const totalCount = checklist.items.length;
            const isLatest = checklist.id === latest?.id;

            return (
              <div key={checklist.id} className={`rounded-lg border p-5 ${statusBg(checklist.overall_status.value)}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {statusIcon(checklist.overall_status.value)}
                    <div>
                      <p className="font-semibold">
                        {checklist.overall_status.label}
                        {isLatest && <span className="ml-2 text-xs text-[hsl(var(--muted-foreground))]">(actual)</span>}
                      </p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">
                        Revisado por {checklist.reviewer?.name} · {checklist.reviewed_at ? formatDateTime(checklist.reviewed_at) : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-mono font-semibold">
                    {compliantCount}/{totalCount}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {checklist.items.map((item) => (
                    <div key={item.id} className="flex items-start gap-2 text-sm">
                      {item.is_compliant ? (
                        <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      )}
                      <div className="flex-1">
                        <span>{item.criterion.name}</span>
                        {item.observations && (
                          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 italic">"{item.observations}"</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {checklist.adjustment_logs && checklist.adjustment_logs.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[hsl(var(--border))]">
                    <p className="text-xs font-semibold mb-2 text-[hsl(var(--muted-foreground))]">Historial de ajustes</p>
                    {checklist.adjustment_logs.map((log) => (
                      <div key={log.id} className="text-xs mb-2">
                        <p><strong>Devuelto:</strong> {log.reason}</p>
                        <p className="text-[hsl(var(--muted-foreground))]">
                          Por {log.returned_by?.name} · {formatDateTime(log.returned_at)}
                          {log.resubmitted_at && ` · Reenviado: ${formatDateTime(log.resubmitted_at)}`}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 mt-4">
                  {isProfessional && isLatest && (
                    <>
                      <button
                        onClick={() => startEdit(checklist.id)}
                        className="px-3 py-1.5 border border-[hsl(var(--border))] rounded-lg text-xs hover:bg-white/50"
                      >
                        Editar
                      </button>
                      {nonCompliantItems.length > 0 && checklist.overall_status.value !== 'in_adjustments' && (
                        <button
                          onClick={() => setReturningId(checklist.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-yellow-500 text-white rounded-lg text-xs font-medium hover:opacity-90"
                        >
                          <RotateCcw className="w-3 h-3" /> Devolver a Ajustes
                        </button>
                      )}
                    </>
                  )}
                  {isLeader && isLatest && checklist.overall_status.value === 'in_adjustments' && (
                    <button
                      onClick={() => handleResubmit(checklist.id)}
                      disabled={resubmitMutation.isPending}
                      className="flex items-center gap-1 px-3 py-1.5 bg-[hsl(var(--primary))] text-white rounded-lg text-xs font-medium hover:opacity-90 disabled:opacity-50"
                    >
                      <Send className="w-3 h-3" /> Reenviar para Verificación
                    </button>
                  )}
                </div>

                {returningId === checklist.id && (
                  <div className="mt-4 p-3 bg-white rounded-lg border border-[hsl(var(--border))]">
                    <p className="text-xs font-semibold mb-2">
                      Indica qué debe ajustar el equipo (se notificará al líder junto con los requisitos no cumplidos)
                    </p>
                    <textarea
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      placeholder="Ej: Por favor amplíen la justificación de originalidad y agreguen dos integrantes más al equipo..."
                      rows={3}
                      className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        onClick={() => { setReturningId(null); setReturnReason(''); }}
                        className="px-3 py-1.5 text-xs border border-[hsl(var(--border))] rounded-lg hover:bg-[hsl(var(--muted))]"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={() => handleReturn(checklist.id)}
                        disabled={returnMutation.isPending}
                        className="px-3 py-1.5 text-xs bg-yellow-500 text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                      >
                        Confirmar Devolución
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
