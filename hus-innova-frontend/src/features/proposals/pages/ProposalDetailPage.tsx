import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { ArrowLeft, Send, Clock, CalendarDays, Building2, CheckCircle, XCircle, ChevronRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useProposal, useSubmitProposal, useTransitionProposal, useRejectWithChecklist } from '@/hooks/useProposals';
import { useChecklistCriteria } from '@/hooks/useCatalogs';
import { ProposalStatusBadge } from '../components/ProposalStatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { useAuthStore } from '@/stores/authStore';
import { ROUTES } from '@/config/routes';
import { PROPOSAL_STATUS_LABELS } from '@/config/constants';
import { formatDate, formatDateTime } from '@/lib/utils';

export function ProposalDetailPage() {
  const { proposalId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { data: proposal, isLoading } = useProposal(Number(proposalId));
  const { data: criteria } = useChecklistCriteria();
  const submitMutation = useSubmitProposal();
  const transitionMutation = useTransitionProposal();
  const rejectMutation = useRejectWithChecklist();

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [checklistItems, setChecklistItems] = useState<{ criterion_id: number; criterion_name: string; is_compliant: boolean; observations: string | null }[]>([]);

  const openRejectModal = () => {
    if (criteria) {
      setChecklistItems(criteria.map((c) => ({
        criterion_id: c.id,
        criterion_name: c.name,
        is_compliant: false,
        observations: null,
      })));
    }
    setRejectionReason('');
    setShowRejectModal(true);
  };

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!proposal) {
    return (
      <div className="text-center py-16">
        <p className="text-[hsl(var(--muted-foreground))]">Propuesta no encontrada.</p>
        <Link to={ROUTES.PROPOSALS} className="text-sm text-[hsl(var(--primary))] hover:underline mt-2 inline-block">
          Volver a propuestas
        </Link>
      </div>
    );
  }

  const isOwner = user?.id === proposal.leader?.id;
  const canSubmit = isOwner && proposal.status === 'draft';
  const userRoles = user?.roles?.map((r) => r.slug) ?? [];
  const canReview = userRoles.includes('admin') || userRoles.includes('innovation_professional');
  const allowedTransitions = proposal.allowed_transitions ?? [];

  const handleSubmit = () => {
    submitMutation.mutate(proposal.id, {
      onSuccess: () => { toast.success('Propuesta enviada exitosamente'); navigate(ROUTES.PROPOSALS); },
      onError: () => toast.error('Error al enviar la propuesta'),
    });
  };

  const handleTransition = (status: string) => {
    const label = PROPOSAL_STATUS_LABELS[status] ?? status;
    transitionMutation.mutate(
      { id: proposal.id, status },
      {
        onSuccess: () => toast.success(`Propuesta cambiada a "${label}"`),
        onError: (err: any) => {
          const msg = err?.response?.data?.message;
          toast.error(msg ?? `Error al cambiar estado a "${label}"`);
        },
      }
    );
  };

  const handleReject = () => {
    if (!rejectionReason.trim() || rejectionReason.length < 10) {
      toast.error('El motivo de rechazo debe tener al menos 10 caracteres');
      return;
    }
    rejectMutation.mutate(
      { id: proposal.id, payload: { rejection_reason: rejectionReason, rejection_checklist: checklistItems } },
      {
        onSuccess: () => {
          toast.success('Propuesta rechazada');
          setShowRejectModal(false);
        },
        onError: (err: any) => {
          const msg = err?.response?.data?.message;
          toast.error(msg ?? 'Error al rechazar la propuesta');
        },
      }
    );
  };

  const toggleCriterion = (idx: number) => {
    setChecklistItems((prev) => prev.map((item, i) => i === idx ? { ...item, is_compliant: !item.is_compliant } : item));
  };

  const updateObservation = (idx: number, value: string) => {
    setChecklistItems((prev) => prev.map((item, i) => i === idx ? { ...item, observations: value || null } : item));
  };

  const approachLabels: Record<string, string> = {
    new_need: 'Necesidad nueva',
    existing_need: 'Necesidad existente',
    improvement: 'Mejora',
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link to={ROUTES.PROPOSALS} className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] mt-0.5">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">{proposal.title}</h1>
            <div className="flex items-center gap-3 mt-2">
              <ProposalStatusBadge status={proposal.status} label={proposal.status_label} />
              <span className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDateTime(proposal.created_at)}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {canSubmit && (
            <button onClick={handleSubmit} disabled={submitMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50">
              <Send className="w-4 h-4" /> Enviar
            </button>
          )}
          {canReview && allowedTransitions.length > 0 && (
            <>
              {allowedTransitions.includes('under_review') && (
                <button onClick={() => handleTransition('under_review')} disabled={transitionMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
                  <ChevronRight className="w-4 h-4" /> Poner en Revisión
                </button>
              )}
              {allowedTransitions.includes('accepted') && (
                <button onClick={() => handleTransition('accepted')} disabled={transitionMutation.isPending}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50">
                  <CheckCircle className="w-4 h-4" /> Aceptar
                </button>
              )}
              {allowedTransitions.includes('rejected') && (
                <button onClick={openRejectModal}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">
                  <XCircle className="w-4 h-4" /> Rechazar
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {proposal.status === 'rejected' && proposal.rejection_reason && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-800">Motivo del rechazo</h3>
          </div>
          <p className="text-sm text-red-700 mb-4">{proposal.rejection_reason}</p>
          {proposal.rejection_checklist && proposal.rejection_checklist.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-red-700 uppercase tracking-wide">Evaluación de criterios</p>
              {proposal.rejection_checklist.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-sm">
                  {item.is_compliant
                    ? <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                    : <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />}
                  <div>
                    <span className={item.is_compliant ? 'text-green-800' : 'text-red-800'}>{item.criterion_name}</span>
                    {item.observations && <p className="text-xs text-red-600 mt-0.5">{item.observations}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Section title="Descripción del Problema">
            <p className="text-sm text-[hsl(var(--foreground))] whitespace-pre-wrap">{proposal.description}</p>
          </Section>
          <Section title="Solución Propuesta">
            <p className="text-sm text-[hsl(var(--foreground))] whitespace-pre-wrap">{proposal.proposed_solution}</p>
          </Section>
          <Section title="Beneficio Esperado">
            <p className="text-sm text-[hsl(var(--foreground))] whitespace-pre-wrap">{proposal.expected_benefit}</p>
          </Section>
          <Section title="Enfoque de Innovación">
            <p className="text-sm font-medium">{approachLabels[proposal.innovation_approach_type] ?? proposal.innovation_approach_type}</p>
            {proposal.innovation_approach_explanation && (
              <p className="text-sm text-[hsl(var(--foreground))] mt-1">{proposal.innovation_approach_explanation}</p>
            )}
          </Section>
          {(proposal.public_value_productivity || proposal.public_value_user_experience || proposal.public_value_democracy || proposal.public_value_results) && (
            <Section title="Valor Público">
              <div className="space-y-3">
                {proposal.public_value_productivity && <ValueItem label="Productividad" value={proposal.public_value_productivity} />}
                {proposal.public_value_user_experience && <ValueItem label="Experiencia del Usuario" value={proposal.public_value_user_experience} />}
                {proposal.public_value_democracy && <ValueItem label="Democracia" value={proposal.public_value_democracy} />}
                {proposal.public_value_results && <ValueItem label="Resultados" value={proposal.public_value_results} />}
              </div>
            </Section>
          )}
        </div>
        <div className="space-y-6">
          <Section title="Detalles">
            <div className="space-y-3 text-sm">
              <DetailRow icon={<Building2 className="w-4 h-4" />} label="Proceso" value={proposal.hospital_process?.name} />
              <DetailRow icon={<CalendarDays className="w-4 h-4" />} label="Cronograma" value={formatDate(proposal.execution_timeline)} />
              <DetailRow label="Líder" value={proposal.leader?.full_name} />
              <DetailRow label="Email" value={proposal.leader?.email} />
            </div>
          </Section>
          {proposal.value_dimensions && proposal.value_dimensions.length > 0 && (
            <Section title="Dimensiones de Valor"><TagList items={proposal.value_dimensions} /></Section>
          )}
          {proposal.innovation_types && proposal.innovation_types.length > 0 && (
            <Section title="Tipos de Innovación"><TagList items={proposal.innovation_types} /></Section>
          )}
          {proposal.expected_impacts && proposal.expected_impacts.length > 0 && (
            <Section title="Impactos Esperados"><TagList items={proposal.expected_impacts} /></Section>
          )}
          {proposal.obstacles && proposal.obstacles.length > 0 && (
            <Section title="Obstáculos">
              <div className="space-y-2">
                {proposal.obstacles.map((o) => (
                  <div key={o.id} className="text-sm">
                    <p className="font-medium">{o.name}</p>
                    {o.justification && <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{o.justification}</p>}
                  </div>
                ))}
              </div>
            </Section>
          )}
          {proposal.required_resources && proposal.required_resources.length > 0 && (
            <Section title="Recursos"><TagList items={proposal.required_resources} /></Section>
          )}
          {proposal.talent_profiles && proposal.talent_profiles.length > 0 && (
            <Section title="Perfiles de Talento"><TagList items={proposal.talent_profiles} /></Section>
          )}
        </div>
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[hsl(var(--border))]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[hsl(var(--foreground))]">Rechazar propuesta</h2>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">Completa el checklist indicando por qué no cumple los criterios</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-sm font-semibold mb-3">Evaluación de criterios de innovación</p>
                <div className="space-y-3">
                  {checklistItems.map((item, idx) => (
                    <div key={item.criterion_id} className="border border-[hsl(var(--border))] rounded-lg p-3">
                      <div className="flex items-center gap-3 mb-2">
                        <button onClick={() => toggleCriterion(idx)}
                          className={`shrink-0 transition-colors ${item.is_compliant ? 'text-green-600' : 'text-red-400'}`}>
                          {item.is_compliant
                            ? <CheckCircle2 className="w-5 h-5" />
                            : <XCircle className="w-5 h-5" />}
                        </button>
                        <span className="text-sm font-medium">{item.criterion_name}</span>
                        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${item.is_compliant ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {item.is_compliant ? 'Cumple' : 'No cumple'}
                        </span>
                      </div>
                      <textarea
                        value={item.observations ?? ''}
                        onChange={(e) => updateObservation(idx, e.target.value)}
                        placeholder="Observaciones sobre este criterio (opcional)..."
                        rows={2}
                        className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[hsl(var(--ring))] resize-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold block mb-2">
                  Motivo general del rechazo <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Explica al usuario por qué su propuesta no fue aprobada (mínimo 10 caracteres)..."
                  rows={4}
                  className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
                />
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">{rejectionReason.length} caracteres</p>
              </div>
            </div>

            <div className="p-6 border-t border-[hsl(var(--border))] flex justify-end gap-3">
              <button onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]">
                Cancelar
              </button>
              <button onClick={handleReject} disabled={rejectMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50">
                <XCircle className="w-4 h-4" />
                {rejectMutation.isPending ? 'Rechazando...' : 'Confirmar Rechazo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
      <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] mb-3">{title}</h3>
      {children}
    </div>
  );
}

function DetailRow({ icon, label, value }: { icon?: React.ReactNode; label: string; value?: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon && <span className="text-[hsl(var(--muted-foreground))]">{icon}</span>}
      <span className="text-[hsl(var(--muted-foreground))]">{label}:</span>
      <span className="font-medium">{value ?? '—'}</span>
    </div>
  );
}

function ValueItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-[hsl(var(--muted-foreground))] uppercase">{label}</p>
      <p className="text-sm mt-0.5">{value}</p>
    </div>
  );
}

function TagList({ items }: { items: { id: number; name: string }[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item.id} className="px-2 py-1 bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] rounded text-xs font-medium">
          {item.name}
        </span>
      ))}
    </div>
  );
}
