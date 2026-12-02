import { useState } from 'react';
import { Award, RefreshCw, Trophy, Medal } from 'lucide-react';
import { toast } from 'sonner';
import { useRanking, useCalculateRanking } from '@/hooks/useEvaluations';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-3 flex-1">
      <div className="flex-1 h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden">
        <div
          className="h-full bg-[hsl(var(--primary))] rounded-full transition-all"
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-sm font-bold text-[hsl(var(--primary))] w-14 text-right">{score.toFixed(1)}</span>
    </div>
  );
}

function RankIcon({ position }: { position: number }) {
  if (position === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
  if (position === 2) return <Medal className="w-5 h-5 text-gray-400" />;
  if (position === 3) return <Medal className="w-5 h-5 text-amber-600" />;
  return (
    <span className="w-5 h-5 flex items-center justify-center text-sm font-bold text-[hsl(var(--muted-foreground))]">
      {position}
    </span>
  );
}

export function RankingPage() {
  const user = useAuthStore((s) => s.user);
  const [year, setYear] = useState(new Date().getFullYear());

  const { data, isLoading } = useRanking(year);
  const calculateMutation = useCalculateRanking();

  const userRoles = user?.roles?.map((r) => r.slug) ?? [];
  const canCalculate = userRoles.includes('admin') || userRoles.includes('innovation_professional');

  const handleCalculate = () => {
    calculateMutation.mutate(year, {
      onSuccess: () => toast.success(`Ranking ${year} calculado exitosamente`),
      onError: (err: any) => {
        const msg = err?.response?.data?.message;
        toast.error(msg ?? 'Error al calcular el ranking');
      },
    });
  };

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 4 }, (_, i) => currentYear - i);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="w-7 h-7 text-yellow-500" />
            Ranking Anual
          </h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Clasificación de proyectos por puntaje de evaluación
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          {canCalculate && (
            <button
              onClick={handleCalculate}
              disabled={calculateMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${calculateMutation.isPending ? 'animate-spin' : ''}`} />
              {calculateMutation.isPending ? 'Calculando...' : 'Recalcular'}
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : !data?.rankings.length ? (
        <div className="text-center py-16 bg-white rounded-lg border border-[hsl(var(--border))]">
          <Award className="w-12 h-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
          <p className="text-[hsl(var(--muted-foreground))]">
            No hay ranking calculado para {year}.
          </p>
          {canCalculate && (
            <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
              Usa "Recalcular" para generar el ranking con las evaluaciones completadas.
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] overflow-hidden">
          {/* Top 3 podium */}
          {data.rankings.length >= 3 && (
            <div className="p-6 bg-gradient-to-b from-[hsl(var(--muted))] to-white grid grid-cols-3 gap-4 mb-4">
              {/* 2nd place */}
              <div className="text-center mt-6">
                <div className="w-10 h-10 rounded-full bg-gray-100 border-2 border-gray-300 flex items-center justify-center mx-auto mb-2">
                  <Medal className="w-5 h-5 text-gray-400" />
                </div>
                <p className="text-sm font-semibold truncate">{data.rankings[1].project.name}</p>
                <p className="text-lg font-bold text-gray-500">{data.rankings[1].average_score.toFixed(1)}</p>
              </div>
              {/* 1st place */}
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-yellow-50 border-2 border-yellow-400 flex items-center justify-center mx-auto mb-2">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                </div>
                <p className="text-sm font-bold truncate">{data.rankings[0].project.name}</p>
                <p className="text-xl font-bold text-yellow-600">{data.rankings[0].average_score.toFixed(1)}</p>
              </div>
              {/* 3rd place */}
              <div className="text-center mt-10">
                <div className="w-10 h-10 rounded-full bg-amber-50 border-2 border-amber-400 flex items-center justify-center mx-auto mb-2">
                  <Medal className="w-5 h-5 text-amber-600" />
                </div>
                <p className="text-sm font-semibold truncate">{data.rankings[2].project.name}</p>
                <p className="text-lg font-bold text-amber-600">{data.rankings[2].average_score.toFixed(1)}</p>
              </div>
            </div>
          )}

          {/* Full table */}
          <div className="divide-y divide-[hsl(var(--border))]">
            {data.rankings.map((entry) => (
              <div key={entry.rank_position} className="flex items-center gap-4 px-5 py-4">
                <div className="w-8 flex justify-center shrink-0">
                  <RankIcon position={entry.rank_position} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{entry.project.name}</p>
                  {entry.project.proposal_title && (
                    <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{entry.project.proposal_title}</p>
                  )}
                </div>
                <ScoreBar score={entry.average_score} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
