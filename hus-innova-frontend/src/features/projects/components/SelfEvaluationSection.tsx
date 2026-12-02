import { useState, useEffect } from 'react';
import { ClipboardList, Save, Pencil, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSelfEvaluation, useSaveSelfEvaluation } from '@/hooks/useProjects';
import type { SelfEvaluationResponse } from '@/services/project.service';

const SCORE_LABELS: Record<number, string> = {
  1: 'Muy bajo',
  2: 'Bajo',
  3: 'Medio',
  4: 'Alto',
  5: 'Muy alto',
};

const SCORE_COLORS: Record<number, string> = {
  1: 'bg-red-100 text-red-700 border-red-200',
  2: 'bg-orange-100 text-orange-700 border-orange-200',
  3: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  4: 'bg-blue-100 text-blue-700 border-blue-200',
  5: 'bg-green-100 text-green-700 border-green-200',
};

type Scores = Record<string, { score: number; justification: string }>;

interface Props {
  projectId: number;
  isLeader: boolean;
}

export function SelfEvaluationSection({ projectId, isLeader }: Props) {
  const { data: response, isLoading } = useSelfEvaluation(projectId);
  const saveMutation = useSaveSelfEvaluation();
  const [editing, setEditing] = useState(false);
  const [scores, setScores] = useState<Scores>({});

  const r = response as SelfEvaluationResponse | undefined;
  const proposalMatrix = r?.proposal_matrix ?? {};
  const criteriaLabels = r?.criteria ?? {};
  const saved = r?.data ?? null;

  // Only show criteria the leader filled at proposal time
  const activeCriteria = Object.keys(proposalMatrix);

  useEffect(() => {
    if (activeCriteria.length === 0) return;
    if (saved?.scores) {
      setScores(saved.scores as Scores);
    } else {
      // Pre-fill with the proposal matrix score so the leader sees their original value
      const initial: Scores = {};
      activeCriteria.forEach((key) => {
        initial[key] = { score: proposalMatrix[key] ?? 3, justification: '' };
      });
      setScores(initial);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r]);

  const handleSave = () => {
    const incomplete = activeCriteria.find(
      (k) => !scores[k]?.justification?.trim() || scores[k].justification.trim().length < 5
    );
    if (incomplete) {
      toast.error('Completa la justificación de cada criterio (mínimo 5 caracteres)');
      return;
    }
    const toSave: Scores = {};
    activeCriteria.forEach((k) => { toSave[k] = scores[k]; });

    saveMutation.mutate(
      { projectId, scores: toSave },
      {
        onSuccess: () => { toast.success('Autoevaluación guardada'); setEditing(false); },
        onError: () => toast.error('Error al guardar la autoevaluación'),
      }
    );
  };

  if (isLoading) return null;

  if (activeCriteria.length === 0) return null;

  const hasSaved = !!saved;
  const showForm = editing || (!hasSaved && isLeader);

  return (
    <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
      <div className="flex items-center gap-3 mb-1">
        <h2 className="font-semibold flex items-center gap-2 flex-1">
          <ClipboardList className="w-5 h-5 text-[hsl(var(--primary))]" />
          Autoevaluación — Matriz de Valor Público
        </h2>
        {hasSaved && (
          <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> Completada
          </span>
        )}
        {hasSaved && !editing && isLeader && (
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
          >
            <Pencil className="w-3.5 h-3.5" /> Editar
          </button>
        )}
      </div>
      <p className="text-xs text-[hsl(var(--muted-foreground))] mb-4">
        Compara tu autoevaluación con los valores que declaraste en la propuesta.
      </p>

      {hasSaved && !editing && (
        <div className="space-y-3">
          <div className="grid grid-cols-12 gap-2 px-1">
            <div className="col-span-4 text-xs font-medium text-[hsl(var(--muted-foreground))]">Dimensión</div>
            <div className="col-span-2 text-xs font-medium text-center text-[hsl(var(--muted-foreground))]">En la propuesta</div>
            <div className="col-span-2 text-xs font-medium text-center text-[hsl(var(--muted-foreground))]">Autoevaluación</div>
            <div className="col-span-4 text-xs font-medium text-[hsl(var(--muted-foreground))]">Justificación</div>
          </div>
          {activeCriteria.map((key) => {
            const entry = (saved.scores as Scores)[key];
            const originalScore = proposalMatrix[key];
            return (
              <div key={key} className="grid grid-cols-12 gap-2 items-start p-3 bg-[hsl(var(--muted)/0.4)] rounded-lg">
                <div className="col-span-4">
                  <p className="text-sm font-medium">{criteriaLabels[key] ?? key}</p>
                </div>
                <div className="col-span-2 flex justify-center">
                  <ScoreBadge score={originalScore} />
                </div>
                <div className="col-span-2 flex justify-center">
                  <ScoreBadge score={entry?.score} highlight />
                </div>
                <div className="col-span-4">
                  <p className="text-xs text-[hsl(var(--foreground))] italic">"{entry?.justification}"</p>
                </div>
              </div>
            );
          })}
          {saved.evaluated_by && (
            <p className="text-xs text-[hsl(var(--muted-foreground))] text-right pt-1">
              Evaluado por {saved.evaluated_by}
            </p>
          )}
        </div>
      )}

      {!hasSaved && !isLeader && (
        <p className="text-sm text-[hsl(var(--muted-foreground))] py-3 text-center">
          El líder aún no ha completado la autoevaluación.
        </p>
      )}

      {showForm && (
        <div className="space-y-4">
          <p className="text-xs text-[hsl(var(--muted-foreground))]">
            Puntúa cada dimensión del 1 al 5 y justifica por qué te das esa nota.
            El valor de la propuesta se muestra como referencia.
          </p>

          {activeCriteria.map((key) => {
            const originalScore = proposalMatrix[key];
            const current = scores[key] ?? { score: originalScore ?? 3, justification: '' };
            return (
              <div key={key} className="border border-[hsl(var(--border))] rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{criteriaLabels[key] ?? key}</p>
                  <span className="flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]">
                    En tu propuesta:
                    <ScoreBadge score={originalScore} />
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setScores((p) => ({ ...p, [key]: { ...p[key], score: n } }))}
                      className={`w-9 h-9 rounded-lg text-sm font-bold border-2 transition-colors ${
                        current.score === n
                          ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-white'
                          : 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary))]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="text-xs text-[hsl(var(--muted-foreground))] ml-1">
                    {SCORE_LABELS[current.score] ?? ''}
                  </span>
                </div>

                <div>
                  <label className="text-xs font-medium text-[hsl(var(--muted-foreground))] mb-1 block">
                    ¿Por qué te pones {current.score}? <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={current.justification}
                    onChange={(e) =>
                      setScores((p) => ({ ...p, [key]: { ...p[key], justification: e.target.value } }))
                    }
                    rows={2}
                    placeholder="Explica brevemente tu autoevaluación..."
                    className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] resize-none"
                  />
                </div>
              </div>
            );
          })}

          <div className="flex justify-end gap-3 pt-1">
            {(editing || hasSaved) && (
              <button
                onClick={() => {
                  setEditing(false);
                  if (saved?.scores) setScores(saved.scores as Scores);
                }}
                className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]"
              >
                Cancelar
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={saveMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saveMutation.isPending ? 'Guardando...' : 'Guardar Autoevaluación'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreBadge({ score, highlight = false }: { score: number; highlight?: boolean }) {
  if (!score) return <span className="text-xs text-[hsl(var(--muted-foreground))]">—</span>;
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${SCORE_COLORS[score] ?? 'bg-gray-100 text-gray-600'}${highlight ? ' ring-2 ring-offset-1 ring-[hsl(var(--primary)/0.4)]' : ''}`}>
      {score}/5
    </span>
  );
}
