import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useCreateLogbookEntry } from '@/hooks/useProjects';
import type { CatalogItem } from '@/types/api.types';

// Reuse the catalog hook pattern for activity types
import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services/catalog.service';

function useActivityTypes() {
  return useQuery({
    queryKey: ['catalogs', 'activity-types'],
    queryFn: catalogService.activityTypes,
    staleTime: 1000 * 60 * 30,
  });
}

interface Props {
  projectId: number;
  onClose: () => void;
}

export function LogbookEntryForm({ projectId, onClose }: Props) {
  const [activityTypeId, setActivityTypeId] = useState<number | null>(null);
  const [content, setContent] = useState('');
  const [pilotObjective, setPilotObjective] = useState('');
  const [pilotVariables, setPilotVariables] = useState('');
  const [pilotPeriod, setPilotPeriod] = useState('');
  const [pilotResult, setPilotResult] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [showPilot, setShowPilot] = useState(false);

  const { data: activityTypes } = useActivityTypes();
  const createMutation = useCreateLogbookEntry();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTypeId) {
      toast.error('Selecciona un tipo de actividad');
      return;
    }
    if (content.trim().length < 10) {
      toast.error('La descripción debe tener al menos 10 caracteres');
      return;
    }

    createMutation.mutate(
      {
        projectId,
        data: {
          activity_type_id: activityTypeId,
          content,
          pilot_objective: pilotObjective || undefined,
          pilot_variables: pilotVariables || undefined,
          pilot_execution_period: pilotPeriod || undefined,
          pilot_preliminary_result: pilotResult || undefined,
          files: files.length > 0 ? files : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success('Entrada registrada exitosamente');
          onClose();
        },
        onError: (err: any) => {
          const errors = err?.response?.data?.errors;
          const firstError = errors ? Object.values(errors)[0] as string[] : null;
          const msg = firstError?.[0] ?? err?.response?.data?.message ?? 'Error al registrar la entrada';
          toast.error(msg);
        },
      }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...newFiles].slice(0, 5));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-[hsl(var(--primary))] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Nueva Entrada de Bitácora</h3>
        <button type="button" onClick={onClose} className="p-1 rounded hover:bg-[hsl(var(--muted))]">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Tipo de actividad *</label>
        <select
          value={activityTypeId ?? ''}
          onChange={(e) => setActivityTypeId(e.target.value ? Number(e.target.value) : null)}
          className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm"
        >
          <option value="">Seleccione...</option>
          {activityTypes?.map((t: CatalogItem) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Descripción de la actividad *</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm"
          placeholder="Describe la actividad realizada (mínimo 10 caracteres)..."
        />
        <p className={`text-xs mt-1 ${content.trim().length < 10 ? 'text-[hsl(var(--muted-foreground))]' : 'text-green-600'}`}>
          {content.trim().length}/10 caracteres mínimo
        </p>
      </div>

      {/* Pilot toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowPilot(!showPilot)}
          className="text-sm text-[hsl(var(--primary))] hover:underline"
        >
          {showPilot ? 'Ocultar campos piloto' : '+ Agregar datos de pilotaje'}
        </button>
      </div>

      {showPilot && (
        <div className="space-y-3 pl-3 border-l-2 border-[hsl(var(--primary))]">
          <input value={pilotObjective} onChange={(e) => setPilotObjective(e.target.value)} placeholder="Objetivo del piloto" className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm" />
          <input value={pilotVariables} onChange={(e) => setPilotVariables(e.target.value)} placeholder="Variables evaluadas" className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm" />
          <input value={pilotPeriod} onChange={(e) => setPilotPeriod(e.target.value)} placeholder="Período de ejecución" className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm" />
          <textarea value={pilotResult} onChange={(e) => setPilotResult(e.target.value)} rows={2} placeholder="Resultado preliminar" className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm" />
        </div>
      )}

      {/* File upload */}
      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-1">
          <Upload className="w-4 h-4" />
          Archivos ({files.length}/5)
        </label>
        <input type="file" multiple onChange={handleFileChange} className="text-sm" />
        {files.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {files.map((f, i) => (
              <span key={i} className="px-2 py-1 bg-[hsl(var(--muted))] rounded text-xs flex items-center gap-1">
                {f.name}
                <button type="button" onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] rounded-lg">
          Cancelar
        </button>
        <button
          type="submit"
          disabled={createMutation.isPending}
          className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {createMutation.isPending ? 'Guardando...' : 'Registrar Entrada'}
        </button>
      </div>
    </form>
  );
}
