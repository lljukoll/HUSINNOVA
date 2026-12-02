import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import { dashboardService } from '@/services/dashboard.service';
import { Lightbulb, FolderKanban, Users, UsersRound, Award, ChevronDown, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const PROPOSAL_STATUS_LABELS: Record<string, string> = {
  draft:           'Borrador',
  submitted:       'Enviada',
  under_review:    'En revisión',
  accepted:        'Aceptada',
  rejected:        'Rechazada',
  in_progress:     'En curso',
  prototyping:     'Prototipado',
  validation:      'Validación',
  finished:        'Finalizada',
  in_checklist:    'En checklist',
  in_adjustments:  'En ajustes',
  in_evaluation:   'En evaluación',
  evaluated:       'Evaluada',
  recognized:      'Reconocida',
};

const PROGRESS_LABELS: Record<string, string> = {
  idea:          'Idea',
  team_formed:   'Equipo formado',
  prototyping:   'Prototipado',
  validation:    'Validación',
  finished:      'Finalizado',
};

const EVALUATION_STATUS_LABELS: Record<string, string> = {
  pending:     'Pendiente',
  in_progress: 'En curso',
  completed:   'Completada',
  blocked:     'Bloqueada',
  delegated:   'Delegada',
};

const PROPOSAL_COLORS = [
  '#3b82f6', '#f59e0b', '#10b981', '#ef4444',
  '#8b5cf6', '#06b6d4', '#f97316', '#84cc16',
];

const PROGRESS_COLORS = ['#6366f1', '#0ea5e9', '#f59e0b', '#10b981', '#8b5cf6'];

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [teammatesOpen, setTeammatesOpen] = useState(false);
  const { data: summary, isLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => dashboardService.summary(),
  });

  const teammatesPerProject: { project_id: number; project_name: string; teammates: number }[] =
    summary?.teammates_per_project ?? [];
  const totalTeammates = teammatesPerProject.reduce((acc, tp) => acc + tp.teammates, 0);

  const canSeeEvaluations = user?.roles?.some((r: { slug: string }) =>
    ['admin', 'innovation_professional', 'committee_evaluator', 'internal_control_chief'].includes(r.slug)
  );
  const isAdminOrInnovation = user?.roles?.some((r: { slug: string }) =>
    ['admin', 'innovation_professional'].includes(r.slug)
  );
  const isEvaluatorOnly =
    !isAdminOrInnovation &&
    !!user?.roles?.some((r: { slug: string }) =>
      ['committee_evaluator', 'internal_control_chief'].includes(r.slug)
    );
  const totalUsers = summary?.user_stats?.total_users ?? 0;

  const proposalsChartData = Object.entries(summary?.proposals_by_status ?? {}).map(
    ([status, count]) => ({ name: PROPOSAL_STATUS_LABELS[status] ?? status, value: count as number })
  );

  const progressChartData = Object.entries(summary?.projects_by_progress ?? {}).map(
    ([state, count]) => ({ name: PROGRESS_LABELS[state] ?? state, value: count as number })
  );

  const evaluationsChartData = Object.entries(summary?.evaluations_by_status ?? {}).map(
    ([status, count]) => ({ name: EVALUATION_STATUS_LABELS[status] ?? status, value: count as number })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">
          Bienvenido, {user?.first_name}
        </h1>
        <p className="text-[hsl(var(--muted-foreground))] mt-1">
          Panel de control · HUS INNOVA - Lab de Soluciones
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : isEvaluatorOnly ? (
        (() => {
          const completedCount = summary?.completed_count ?? 0;
          const conflictCount  = summary?.conflict_count  ?? 0;
          const pendingCount   = summary?.pending_count   ?? 0;
          const statusData = [
            { name: 'Completadas',           value: completedCount, color: '#10b981' },
            { name: 'Pendientes',            value: pendingCount,   color: '#3b82f6' },
            { name: 'Con conflicto interés', value: conflictCount,  color: '#ef4444' },
          ];
          const statusPieData = statusData.filter((d) => d.value > 0);

          return (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Total Evaluaciones"
                  value={summary?.evaluations_count ?? 0}
                  icon={Award}
                  color="text-amber-600"
                  bg="bg-amber-50 dark:bg-amber-900/20"
                />
                <StatCard
                  label="Completadas"
                  value={completedCount}
                  icon={CheckCircle2}
                  color="text-green-600"
                  bg="bg-green-50 dark:bg-green-900/20"
                />
                <StatCard
                  label="Pendientes"
                  value={pendingCount}
                  icon={Clock}
                  color="text-blue-600"
                  bg="bg-blue-50 dark:bg-blue-900/20"
                />
                <StatCard
                  label="Con conflicto interés"
                  value={conflictCount}
                  icon={AlertTriangle}
                  color="text-red-600"
                  bg="bg-red-50 dark:bg-red-900/20"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
                  <h2 className="text-base font-semibold text-[hsl(var(--foreground))] mb-4">
                    Mis Evaluaciones
                  </h2>
                  {statusPieData.length === 0 ? (
                    <div className="h-56 flex items-center justify-center text-[hsl(var(--muted-foreground))] text-sm">
                      Sin datos aún
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={statusData} margin={{ top: 4, right: 8, left: -16, bottom: 24 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                          interval={0}
                        />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{
                            background: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                          cursor={{ fill: 'hsl(var(--muted))' }}
                        />
                        <Bar dataKey="value" name="Cantidad" radius={[4, 4, 0, 0]}>
                          {statusData.map((d, i) => (
                            <Cell key={i} fill={d.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
                  <h2 className="text-base font-semibold text-[hsl(var(--foreground))] mb-4">
                    Distribución de mis evaluaciones
                  </h2>
                  {statusPieData.length === 0 ? (
                    <div className="h-56 flex items-center justify-center text-[hsl(var(--muted-foreground))] text-sm">
                      Sin datos aún
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie
                          data={statusPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="45%"
                          outerRadius={90}
                          label={({ percent }) =>
                            percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''
                          }
                          labelLine={false}
                        >
                          {statusPieData.map((d, i) => (
                            <Cell key={i} fill={d.color} />
                          ))}
                        </Pie>
                        <Legend
                          iconType="circle"
                          iconSize={8}
                          formatter={(value) => (
                            <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>{value}</span>
                          )}
                        />
                        <Tooltip
                          contentStyle={{
                            background: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: 8,
                            fontSize: 12,
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </>
          );
        })()
      ) : (
        <>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
              canSeeEvaluations ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
            }`}
          >
            <StatCard
              label="Propuestas"
              value={summary?.proposals_count ?? 0}
              icon={Lightbulb}
              color="text-blue-600"
              bg="bg-blue-50 dark:bg-blue-900/20"
            />
            <StatCard
              label="Proyectos"
              value={summary?.active_projects_count ?? 0}
              icon={FolderKanban}
              color="text-green-600"
              bg="bg-green-50 dark:bg-green-900/20"
            />

            {isAdminOrInnovation ? (
              <StatCard
                label="Total de Usuarios"
                value={totalUsers}
                icon={UsersRound}
                color="text-purple-600"
                bg="bg-purple-50 dark:bg-purple-900/20"
              />
            ) : (
              <button
                type="button"
                onClick={() => setTeammatesOpen((o) => !o)}
                disabled={teammatesPerProject.length === 0}
                aria-expanded={teammatesOpen}
                className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6 text-left hover:bg-[hsl(var(--muted))]/40 transition-colors disabled:cursor-default disabled:hover:bg-transparent"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-[hsl(var(--muted-foreground))] flex items-center gap-1.5">
                      Integrantes por Proyecto
                      {teammatesPerProject.length > 0 && (
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${teammatesOpen ? 'rotate-180' : ''}`}
                        />
                      )}
                    </p>
                    <p className="text-3xl font-bold text-[hsl(var(--foreground))] mt-1">{totalTeammates}</p>
                  </div>
                  <div className="w-12 h-12 rounded-lg bg-sky-50 dark:bg-sky-900/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-sky-600" />
                  </div>
                </div>
              </button>
            )}

            {canSeeEvaluations && (
              <StatCard
                label="Evaluaciones"
                value={summary?.evaluations_count ?? 0}
                icon={Award}
                color="text-amber-600"
                bg="bg-amber-50 dark:bg-amber-900/20"
              />
            )}
          </div>

          {teammatesPerProject.length > 0 && (
            <div
              className="grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out"
              style={{
                gridTemplateRows: teammatesOpen ? '1fr' : '0fr',
                opacity: teammatesOpen ? 1 : 0,
                marginTop: teammatesOpen ? undefined : '-1.5rem',
              }}
              aria-hidden={!teammatesOpen}
            >
              <div className="overflow-hidden">
                <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-base font-semibold text-[hsl(var(--foreground))] flex items-center gap-2">
                      <Users className="w-5 h-5 text-[hsl(var(--primary))]" />
                      Detalle de integrantes por proyecto
                    </h2>
                    <span className="text-xs text-[hsl(var(--muted-foreground))]">
                      {teammatesPerProject.length}{' '}
                      {teammatesPerProject.length === 1 ? 'proyecto' : 'proyectos'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 max-h-72 overflow-y-auto pr-1">
                    {teammatesPerProject.map((tp) => (
                      <div
                        key={tp.project_id}
                        className="flex items-center justify-between py-2 border-b border-[hsl(var(--border))] last:border-0"
                      >
                        <span
                          className="text-sm text-[hsl(var(--foreground))] truncate pr-2"
                          title={tp.project_name}
                        >
                          {tp.project_name}
                        </span>
                        <span className="text-sm font-semibold text-[hsl(var(--primary))] shrink-0">
                          {tp.teammates}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
              <h2 className="text-base font-semibold text-[hsl(var(--foreground))] mb-4">
                Propuestas por Estado
              </h2>
              {proposalsChartData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-[hsl(var(--muted-foreground))] text-sm">
                  Sin datos aún
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={proposalsChartData} margin={{ top: 4, right: 8, left: -16, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                      angle={-35}
                      textAnchor="end"
                      interval={0}
                    />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      cursor={{ fill: 'hsl(var(--muted))' }}
                    />
                    <Bar dataKey="value" name="Cantidad" radius={[4, 4, 0, 0]}>
                      {proposalsChartData.map((_, i) => (
                        <Cell key={i} fill={PROPOSAL_COLORS[i % PROPOSAL_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
              <h2 className="text-base font-semibold text-[hsl(var(--foreground))] mb-4">
                Proyectos por Etapa
              </h2>
              {progressChartData.length === 0 ? (
                <div className="h-48 flex items-center justify-center text-[hsl(var(--muted-foreground))] text-sm">
                  Sin datos aún
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={progressChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={80}
                      label={({ name, percent }) =>
                        percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''
                      }
                      labelLine={false}
                    >
                      {progressChartData.map((_, i) => (
                        <Cell key={i} fill={PROGRESS_COLORS[i % PROGRESS_COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => (
                        <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>{value}</span>
                      )}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  bg,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bg: string;
}) {
  return (
    <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">{label}</p>
          <p className="text-3xl font-bold text-[hsl(var(--foreground))] mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-lg ${bg} flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </div>
  );
}
