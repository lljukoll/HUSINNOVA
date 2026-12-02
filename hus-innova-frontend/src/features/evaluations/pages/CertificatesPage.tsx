import { useState } from 'react';
import { Link } from 'react-router';
import { Award, Eye, Users, CheckCircle2, Clock, ChevronRight, X, Trophy, Medal, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useCertificates, useEligibleProjects, useGenerateCertificates } from '@/hooks/useCertificates';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDate } from '@/lib/utils';
import type { EligibleProject } from '@/types/certificate.types';

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return <span className="text-[hsl(var(--muted-foreground))]">—</span>;
  const color = score >= 80 ? 'text-green-700 bg-green-50' : score >= 60 ? 'text-blue-700 bg-blue-50' : 'text-yellow-700 bg-yellow-50';
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>
      {score.toFixed(1)} / 100
    </span>
  );
}

function RankBadge({ position, year }: { position: number; year: number }) {
  const config: Record<number, { label: string; bg: string; text: string; Icon: typeof Trophy }> = {
    1: { label: '1° lugar', bg: 'bg-yellow-50 border-yellow-300', text: 'text-yellow-700', Icon: Trophy },
    2: { label: '2° lugar', bg: 'bg-gray-50 border-gray-300', text: 'text-gray-600', Icon: Medal },
    3: { label: '3° lugar', bg: 'bg-amber-50 border-amber-300', text: 'text-amber-700', Icon: Medal },
  };
  const { label, bg, text, Icon } = config[position] ?? config[3];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${bg} ${text}`}>
      <Icon className="w-3.5 h-3.5" />
      {label} · {year}
    </span>
  );
}

function GenerateModal({ project, onClose }: { project: EligibleProject; onClose: () => void }) {
  const [director, setDirector] = useState('');
  const [subdirector, setSubdirector] = useState('');
  const generateMutation = useGenerateCertificates();

  const handleGenerate = () => {
    if (!director.trim() || !subdirector.trim()) {
      toast.error('Completa los nombres de los firmantes');
      return;
    }
    generateMutation.mutate(
      { projectId: project.id, payload: { signed_by_director: director, signed_by_research_subdirector: subdirector } },
      {
        onSuccess: (res) => {
          toast.success(res.message);
          onClose();
        },
        onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al generar certificados'),
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">Generar Certificados</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[hsl(var(--muted))]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[hsl(var(--muted))] rounded-lg p-3 mb-5 text-sm">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <p className="font-medium text-[hsl(var(--foreground))]">{project.name}</p>
            <RankBadge position={project.rank_position} year={project.year} />
          </div>
          <p className="text-[hsl(var(--muted-foreground))] text-xs mt-0.5">{project.proposal_title}</p>
          <div className="flex items-center gap-3 mt-2 text-xs text-[hsl(var(--muted-foreground))]">
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {project.members_count} miembros</span>
            <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5" /> {project.final_score?.toFixed(1)} pts</span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre del Director</label>
            <input
              type="text"
              value={director}
              onChange={(e) => setDirector(e.target.value)}
              placeholder="Ej. Dr. Carlos Pérez Gómez"
              className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nombre del Subdirector de Investigación</label>
            <input
              type="text"
              value={subdirector}
              onChange={(e) => setSubdirector(e.target.value)}
              placeholder="Ej. Dra. María López Rodríguez"
              className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            />
          </div>
        </div>

        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-4">
          Se generarán {project.certificates_pending} certificado(s) para los miembros activos del proyecto que aún no tienen uno.
        </p>

        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]">
            Cancelar
          </button>
          <button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            <Award className="w-4 h-4" />
            {generateMutation.isPending ? 'Generando...' : 'Generar Certificados'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CertificatesPage() {
  const user = useAuthStore((s) => s.user);
  const userRoles = user?.roles?.map((r) => r.slug) ?? [];
  const canManage = userRoles.includes('admin') || userRoles.includes('innovation_professional');

  const { data: certData, isLoading: certLoading } = useCertificates();
  const { data: eligibleProjects, isLoading: projLoading } = useEligibleProjects();

  const [activeTab, setActiveTab] = useState<'projects' | 'issued'>(canManage ? 'projects' : 'issued');
  const [generateProject, setGenerateProject] = useState<EligibleProject | null>(null);

  const certificates = certData?.data ?? [];
  const isLoading = certLoading || (canManage && projLoading);

  if (isLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Certificados</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          {canManage
            ? 'Genera y gestiona los certificados de participación en innovación'
            : 'Tus certificados de participación en proyectos de innovación'}
        </p>
      </div>

      {canManage && (
        <div className="flex gap-1 border-b border-[hsl(var(--border))]">
          {([['projects', 'Proyectos Elegibles'], ['issued', 'Certificados Emitidos']] as const).map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-[hsl(var(--primary))] text-[hsl(var(--primary))]'
                  : 'border-transparent text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {activeTab === 'projects' && canManage && (
        <>
          {(!eligibleProjects || eligibleProjects.length === 0) ? (
            <div className="text-center py-16 bg-white rounded-lg border border-[hsl(var(--border))]">
              <Trophy className="w-12 h-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
              <p className="text-[hsl(var(--muted-foreground))]">No hay proyectos en el top 3 del ranking aún.</p>
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-2">
                Solo los 3 primeros lugares del ranking anual reciben certificado.
                Calcula el ranking del año para que aparezcan aquí.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                <strong>Top 3 del ranking</strong> — Solo los 3 primeros lugares de cada año reciben certificado de reconocimiento.
              </div>
              {eligibleProjects.map((project) => (
                <div key={project.id} className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-semibold">{project.name}</h3>
                        <RankBadge position={project.rank_position} year={project.year} />
                      </div>
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 truncate">{project.proposal_title}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-[hsl(var(--muted-foreground))]">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" /> {project.members_count} miembros
                        </span>
                        <span className="flex items-center gap-1">
                          <Award className="w-4 h-4" /> Puntaje: <ScoreBadge score={project.final_score} />
                        </span>
                        {project.certificates_count > 0 && (
                          <span className="flex items-center gap-1 text-green-600">
                            <CheckCircle2 className="w-4 h-4" />
                            {project.certificates_count} emitido(s)
                          </span>
                        )}
                        {project.certificates_pending > 0 && (
                          <span className="flex items-center gap-1 text-yellow-600">
                            <Clock className="w-4 h-4" />
                            {project.certificates_pending} pendiente(s)
                          </span>
                        )}
                      </div>
                      {!project.year_evaluations_completed && (
                        <div className="mt-3 flex items-start gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            No se pueden emitir certificados todavía: faltan <strong>{project.year_pending_evaluations}</strong> evaluación(es) por completar en el año {project.year}. El ranking aún no es definitivo.
                          </span>
                        </div>
                      )}
                    </div>
                    {project.certificates_pending > 0 && project.year_evaluations_completed && (
                      <button
                        onClick={() => setGenerateProject(project)}
                        className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 shrink-0"
                      >
                        <Award className="w-4 h-4" />
                        Generar
                      </button>
                    )}
                    {project.certificates_pending > 0 && !project.year_evaluations_completed && (
                      <button
                        disabled
                        title="Espera a que todos los evaluadores terminen sus evaluaciones del año"
                        className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] rounded-lg text-sm font-medium cursor-not-allowed shrink-0"
                      >
                        <Award className="w-4 h-4" />
                        Generar
                      </button>
                    )}
                    {project.certificates_pending === 0 && (
                      <span className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Completo
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'issued' && (
        <>
          {certificates.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-lg border border-[hsl(var(--border))]">
              <Award className="w-12 h-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
              <p className="text-[hsl(var(--muted-foreground))]">
                {canManage ? 'No hay certificados emitidos aún.' : 'Aún no tienes certificados emitidos.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {certificates.map((cert) => (
                <div key={cert.id} className="bg-white rounded-lg border border-[hsl(var(--border))] p-5 hover:shadow-md transition-shadow">
                  <div className="h-1.5 bg-gradient-to-r from-[hsl(var(--primary))] to-blue-400 rounded-full mb-4" />

                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-[hsl(var(--primary)/0.1)] flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-[hsl(var(--primary))]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{cert.user?.name ?? '—'}</p>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">{cert.user?.role_label}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-sm mb-4">
                    <p className="font-medium text-[hsl(var(--foreground))] leading-tight">{cert.project?.name}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))] leading-tight truncate">{cert.project?.proposal_title}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-[hsl(var(--muted-foreground))]">
                        Emitido: {formatDate(cert.issued_at)}
                      </span>
                      <ScoreBadge score={cert.project?.final_score ?? null} />
                    </div>
                  </div>

                  <Link
                    to={`/certificates/${cert.id}/print`}
                    className="flex items-center justify-center gap-2 w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm font-medium hover:bg-[hsl(var(--muted))] transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Ver Certificado
                    <ChevronRight className="w-3.5 h-3.5 ml-auto" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {generateProject && (
        <GenerateModal project={generateProject} onClose={() => setGenerateProject(null)} />
      )}
    </div>
  );
}
