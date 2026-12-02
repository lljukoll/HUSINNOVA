import { useState } from 'react';
import { X, CheckSquare, Square } from 'lucide-react';
import { toast } from 'sonner';
import { useEvaluators, useAssignEvaluator } from '@/hooks/useEvaluations';
import { useProjects } from '@/hooks/useProjects';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';

interface Props {
  onClose: () => void;
}

export function AssignEvaluatorModal({ onClose }: Props) {
  const { data: projectsData } = useProjects({ progress_state: 'finished' });
  const { data: evaluators, isLoading: evalLoading } = useEvaluators();
  const assignMutation = useAssignEvaluator();

  const [selectedProject, setSelectedProject] = useState('');
  const [selectedEvaluators, setSelectedEvaluators] = useState<number[]>([]);
  const [assigning, setAssigning] = useState(false);

  const toggleEvaluator = (id: number) => {
    setSelectedEvaluators((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAssign = async () => {
    if (!selectedProject) {
      toast.error('Selecciona un proyecto');
      return;
    }
    if (selectedEvaluators.length === 0) {
      toast.error('Selecciona al menos un evaluador');
      return;
    }

    setAssigning(true);
    let successCount = 0;
    const errors: string[] = [];

    for (const evaluatorId of selectedEvaluators) {
      try {
        await new Promise<void>((resolve, reject) => {
          assignMutation.mutate(
            { projectId: Number(selectedProject), evaluatorUserId: evaluatorId },
            { onSuccess: () => { successCount++; resolve(); }, onError: (err: any) => reject(err) }
          );
        });
      } catch (err: any) {
        const msg = err?.response?.data?.message;
        const evaluator = evaluators?.find((e) => e.id === evaluatorId);
        const label = evaluator?.name ?? `ID ${evaluatorId}`;
        errors.push(msg ? `${label}: ${msg}` : label);
      }
    }

    setAssigning(false);

    if (successCount > 0) {
      toast.success(`${successCount} evaluador${successCount > 1 ? 'es asignados' : ' asignado'} exitosamente`);
    }
    if (errors.length > 0) {
      toast.error(`No se pudo asignar: ${errors.join(', ')}`);
    }
    if (successCount > 0) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">Asignar Evaluación</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[hsl(var(--muted))]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Proyecto</label>
            <select
              value={selectedProject}
              onChange={(e) => { setSelectedProject(e.target.value); setSelectedEvaluators([]); }}
              className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            >
              <option value="">Selecciona un proyecto...</option>
              {projectsData?.data.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium">Evaluadores del Comité</label>
              {evaluators && evaluators.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedEvaluators(
                      selectedEvaluators.length === evaluators.length
                        ? []
                        : evaluators.map((e) => e.id)
                    )
                  }
                  className="text-xs text-[hsl(var(--primary))] hover:underline"
                >
                  {selectedEvaluators.length === evaluators?.length ? 'Quitar todos' : 'Seleccionar todos'}
                </button>
              )}
            </div>

            {evalLoading ? (
              <div className="flex justify-center py-3"><LoadingSpinner size="sm" /></div>
            ) : (
              <div className="border border-[hsl(var(--border))] rounded-lg divide-y divide-[hsl(var(--border))] max-h-52 overflow-y-auto">
                {evaluators?.map((ev) => {
                  const checked = selectedEvaluators.includes(ev.id);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => toggleEvaluator(ev.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors
                        ${checked ? 'bg-[hsl(var(--primary)/0.06)]' : 'hover:bg-[hsl(var(--muted))]'}`}
                    >
                      {checked
                        ? <CheckSquare className="w-4 h-4 text-[hsl(var(--primary))] shrink-0" />
                        : <Square className="w-4 h-4 text-[hsl(var(--muted-foreground))] shrink-0" />
                      }
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{ev.name}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{ev.email}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedEvaluators.length > 0 && (
              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1.5">
                {selectedEvaluators.length} evaluador{selectedEvaluators.length > 1 ? 'es' : ''} seleccionado{selectedEvaluators.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]"
          >
            Cancelar
          </button>
          <button
            onClick={handleAssign}
            disabled={assigning || !selectedProject || selectedEvaluators.length === 0}
            className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {assigning ? 'Asignando...' : `Asignar${selectedEvaluators.length > 1 ? ` (${selectedEvaluators.length})` : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
}
