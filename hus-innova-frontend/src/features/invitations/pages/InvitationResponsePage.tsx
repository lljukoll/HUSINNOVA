import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import api from '@/lib/axios';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { CheckCircle, XCircle, Building2, User } from 'lucide-react';

interface InvitationData {
  token: string;
  status: 'pending' | 'accepted' | 'rejected';
  invitee_email: string;
  talent_profile: { id: number; name: string } | null;
  proposal: {
    id: number;
    title: string;
    description: string;
    proposed_solution: string;
    expected_benefit: string;
    status: string;
    status_label: string;
    hospital_process: { name: string } | null;
    leader: { full_name: string; email: string };
    value_dimensions: { name: string }[];
  };
}

export function InvitationResponsePage() {
  const { token } = useParams<{ token: string }>();
  const [responded, setResponded] = useState<'accepted' | 'rejected' | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['invitation', token],
    queryFn: () =>
      api.get<InvitationData>(`/v1/invitations/${token}`).then((r) => r.data),
    enabled: !!token,
    retry: false,
  });

  const respondMutation = useMutation({
    mutationFn: (response: 'accepted' | 'rejected') =>
      api.post(`/v1/invitations/${token}/respond`, { response }),
    onSuccess: (_, response) => setResponded(response),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[hsl(var(--muted))] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[hsl(var(--muted))] flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow p-8 max-w-md w-full text-center">
          <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[hsl(var(--foreground))] mb-2">Invitación no encontrada</h2>
          <p className="text-[hsl(var(--muted-foreground))] text-sm">
            El enlace es inválido o ya expiró.
          </p>
        </div>
      </div>
    );
  }

  const alreadyResponded = data.status !== 'pending';
  const finalStatus = responded ?? (alreadyResponded ? data.status : null);

  return (
    <div className="min-h-screen bg-[hsl(var(--muted))] p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center mb-6">
          <img src="/lgo-hus.png" alt="Hospital Universitario de Santander" className="h-14 w-auto object-contain" />
        </div>

        {/* Response result */}
        {finalStatus && (
          <div className={`rounded-xl p-5 mb-4 flex items-center gap-4 ${
            finalStatus === 'accepted' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            {finalStatus === 'accepted'
              ? <CheckCircle className="w-8 h-8 text-green-600 shrink-0" />
              : <XCircle className="w-8 h-8 text-red-600 shrink-0" />}
            <div>
              <p className="font-semibold text-[hsl(var(--foreground))]">
                {finalStatus === 'accepted' ? '¡Invitación aceptada!' : 'Invitación rechazada'}
              </p>
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                {finalStatus === 'accepted'
                  ? 'Serás añadido al equipo cuando el proyecto inicie. Te contactaremos pronto.'
                  : 'Has rechazado esta invitación.'}
              </p>
            </div>
          </div>
        )}

        {/* Proposal card */}
        <div className="bg-white rounded-xl border border-[hsl(var(--border))] overflow-hidden">
          <div className="p-6 border-b border-[hsl(var(--border))]">
            <h1 className="text-xl font-bold text-[hsl(var(--foreground))] mb-1">{data.proposal.title}</h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-[hsl(var(--muted-foreground))]">
              {data.talent_profile && (
                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                  Perfil solicitado: {data.talent_profile.name}
                </span>
              )}
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))]">
                <User className="w-4 h-4 shrink-0" />
                <span>Líder: <strong className="text-[hsl(var(--foreground))]">{data.proposal.leader.full_name}</strong></span>
              </div>
              {data.proposal.hospital_process && (
                <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))]">
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Proceso: <strong className="text-[hsl(var(--foreground))]">{data.proposal.hospital_process.name}</strong></span>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Descripción del problema</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))] whitespace-pre-wrap">{data.proposal.description}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Solución propuesta</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))] whitespace-pre-wrap">{data.proposal.proposed_solution}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Beneficio esperado</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))] whitespace-pre-wrap">{data.proposal.expected_benefit}</p>
            </div>

            {data.proposal.value_dimensions?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] mb-2">Dimensiones de valor</h3>
                <div className="flex flex-wrap gap-1.5">
                  {data.proposal.value_dimensions.map((d, i) => (
                    <span key={i} className="px-2 py-1 bg-[hsl(var(--muted))] rounded text-xs">{d.name}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          {!finalStatus && (
            <div className="p-6 border-t border-[hsl(var(--border))] bg-[hsl(var(--muted))/30]">
              <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4 text-center">
                Invitación para: <strong>{data.invitee_email}</strong>
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => respondMutation.mutate('rejected')}
                  disabled={respondMutation.isPending}
                  className="flex items-center gap-2 px-6 py-2.5 border border-red-300 text-red-700 rounded-lg text-sm font-medium hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  Rechazar
                </button>
                <button
                  onClick={() => respondMutation.mutate('accepted')}
                  disabled={respondMutation.isPending}
                  className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  Aceptar invitación
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
