import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { ArrowLeft, Send, Plus, Trash2, FileText, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useValidationReport, useCreateValidationReport, useUpdateValidationReport, useSubmitValidationReport } from '@/hooks/useValidation';
import { useProject } from '@/hooks/useProjects';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ROUTES } from '@/config/routes';
import type { ValidationReportFormData } from '@/types/validation.types';

const TRAFFIC_LIGHT_OPTIONS = [
  { value: 'green' as const, label: 'Verde', color: 'bg-green-500', desc: 'Resultados positivos' },
  { value: 'yellow' as const, label: 'Amarillo', color: 'bg-yellow-400', desc: 'Resultados parciales' },
  { value: 'red' as const, label: 'Rojo', color: 'bg-red-500', desc: 'Resultados no alcanzados' },
];

const emptyIndicator = () => ({ indicator_name: '', pre_value: '', post_value: '', unit: '' });

export function ValidationReportPage() {
  const { projectId } = useParams();
  const id = Number(projectId);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const { data: project, isLoading: projectLoading } = useProject(id);
  const { data: report, isLoading: reportLoading, error } = useValidationReport(id);

  const createMutation = useCreateValidationReport();
  const updateMutation = useUpdateValidationReport();
  const submitMutation = useSubmitValidationReport();

  const hasReport = !!report && !(error as { response?: { status?: number } })?.response;
  const isSubmitted = report?.submitted_at != null;
  const isLeader = project?.members?.some((m) => m.user_id === user?.id && m.role === 'leader');

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ValidationReportFormData>({
    traffic_light: 'green',
    summary: '',
    indicators: [emptyIndicator()],
  });

  const startEdit = () => {
    if (report) {
      setForm({
        traffic_light: report.traffic_light?.value ?? 'green',
        summary: report.summary,
        indicators: report.indicators.map((ind) => ({
          indicator_name: ind.indicator_name,
          pre_value: ind.pre_value,
          post_value: ind.post_value,
          unit: ind.unit,
        })),
      });
    }
    setEditing(true);
  };

  const addIndicator = () => setForm({ ...form, indicators: [...form.indicators, emptyIndicator()] });

  const removeIndicator = (idx: number) => {
    if (form.indicators.length <= 1) return;
    setForm({ ...form, indicators: form.indicators.filter((_, i) => i !== idx) });
  };

  const updateIndicator = (idx: number, field: string, value: string) => {
    const updated = [...form.indicators];
    updated[idx] = { ...updated[idx], [field]: value };
    setForm({ ...form, indicators: updated });
  };

  const handleSave = () => {
    if (!form.summary.trim()) {
      toast.error('El resumen es requerido');
      return;
    }
    if (form.indicators.some((ind) => !ind.indicator_name || !ind.unit || ind.pre_value === '' || ind.post_value === '')) {
      toast.error('Complete todos los campos de cada indicador');
      return;
    }

    const mutation = hasReport ? updateMutation : createMutation;
    mutation.mutate(
      { projectId: id, data: form },
      {
        onSuccess: () => {
          toast.success(hasReport ? 'Reporte actualizado' : 'Reporte creado');
          setEditing(false);
        },
        onError: (err: any) => {
          const errors = err?.response?.data?.errors;
          if (errors) {
            const messages = Object.values(errors).flat() as string[];
            messages.forEach((msg) => toast.error(msg));
          } else {
            toast.error(err?.response?.data?.message ?? 'Error al guardar el reporte');
          }
        },
      }
    );
  };

  const handleSubmit = () => {
    if (!confirm('Una vez enviado, el reporte no podrá ser editado. ¿Continuar?')) return;
    submitMutation.mutate(id, {
      onSuccess: () => toast.success('Reporte enviado exitosamente'),
      onError: () => toast.error('Error al enviar el reporte'),
    });
  };

  if (projectLoading || reportLoading) {
    return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;
  }

  if (!project) {
    return (
      <div className="text-center py-16">
        <p className="text-[hsl(var(--muted-foreground))]">Proyecto no encontrado.</p>
      </div>
    );
  }

  // Show form if editing or no report exists
  if (editing || (!hasReport && isLeader)) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-3">
          <button
            onClick={() => hasReport ? setEditing(false) : navigate(`/projects/${id}`)}
            className="p-2 rounded-lg hover:bg-[hsl(var(--muted))]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold">{hasReport ? 'Editar' : 'Crear'} Reporte de Validación</h1>
        </div>

        {/* Traffic Light */}
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
          <h2 className="font-semibold mb-3">Semáforo de Resultados</h2>
          <div className="grid grid-cols-3 gap-3">
            {TRAFFIC_LIGHT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setForm({ ...form, traffic_light: opt.value })}
                className={`p-4 rounded-lg border-2 text-center transition-colors ${
                  form.traffic_light === opt.value
                    ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.05)]'
                    : 'border-[hsl(var(--border))] hover:border-[hsl(var(--muted-foreground))]'
                }`}
              >
                <div className={`w-8 h-8 rounded-full ${opt.color} mx-auto mb-2`} />
                <p className="font-medium text-sm">{opt.label}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
          <h2 className="font-semibold mb-3">Resumen</h2>
          <textarea
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            rows={4}
            className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            placeholder="Describa los resultados del proceso de validación..."
          />
        </div>

        {/* Indicators */}
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Indicadores Pre/Post</h2>
            <button onClick={addIndicator} className="flex items-center gap-1 text-sm text-[hsl(var(--primary))] hover:underline">
              <Plus className="w-4 h-4" /> Agregar
            </button>
          </div>
          <div className="space-y-4">
            {form.indicators.map((ind, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-3 items-end p-3 bg-[hsl(var(--muted))] rounded-lg">
                <div className="col-span-4">
                  <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">Nombre del indicador</label>
                  <input
                    value={ind.indicator_name}
                    onChange={(e) => updateIndicator(idx, 'indicator_name', e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                    placeholder="Ej: Tiempo de espera"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">Valor Pre</label>
                  <input
                    type="number"
                    step="any"
                    value={ind.pre_value}
                    onChange={(e) => updateIndicator(idx, 'pre_value', e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">Valor Post</label>
                  <input
                    type="number"
                    step="any"
                    value={ind.post_value}
                    onChange={(e) => updateIndicator(idx, 'post_value', e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                  />
                </div>
                <div className="col-span-3">
                  <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">Unidad</label>
                  <input
                    value={ind.unit}
                    onChange={(e) => updateIndicator(idx, 'unit', e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
                    placeholder="Ej: minutos"
                  />
                </div>
                <div className="col-span-1 flex justify-center">
                  <button
                    onClick={() => removeIndicator(idx)}
                    disabled={form.indicators.length <= 1}
                    className="p-2 rounded hover:bg-red-50 text-[hsl(var(--muted-foreground))] hover:text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* File upload */}
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
          <h2 className="font-semibold mb-3">Reporte Final (PDF, opcional)</h2>
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setForm({ ...form, final_report: e.target.files?.[0] })}
            className="text-sm"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => hasReport ? setEditing(false) : navigate(`/projects/${id}`)}
            className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={createMutation.isPending || updateMutation.isPending}
            className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {createMutation.isPending || updateMutation.isPending ? 'Guardando...' : 'Guardar Reporte'}
          </button>
        </div>
      </div>
    );
  }

  // Read-only view
  if (!hasReport) {
    return (
      <div className="space-y-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-3">
          <Link to={ROUTES.PROJECTS.replace(':projectId', '')} className="p-2 rounded-lg hover:bg-[hsl(var(--muted))]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-2xl font-bold">Reporte de Validación</h1>
        </div>
        <div className="text-center py-16 bg-white rounded-lg border border-[hsl(var(--border))]">
          <AlertTriangle className="w-10 h-10 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
          <p className="text-[hsl(var(--muted-foreground))]">Este proyecto aún no tiene reporte de validación.</p>
        </div>
      </div>
    );
  }

  const trafficLightColor = {
    green: 'bg-green-500',
    yellow: 'bg-yellow-400',
    red: 'bg-red-500',
  }[report.traffic_light?.value ?? 'green'];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Link
            to={`/projects/${id}`}
            className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Reporte de Validación</h1>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">{project.name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {!isSubmitted && isLeader && (
            <>
              <button onClick={startEdit} className="px-3 py-1.5 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]">
                Editar
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitMutation.isPending}
                className="flex items-center gap-2 px-3 py-1.5 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
              >
                <Send className="w-4 h-4" /> Enviar
              </button>
            </>
          )}
          {isSubmitted && (
            <span className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-sm font-medium">
              Enviado
            </span>
          )}
        </div>
      </div>

      {/* Traffic Light */}
      <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
        <h2 className="font-semibold mb-3">Semáforo de Resultados</h2>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${trafficLightColor}`} />
          <div>
            <p className="font-medium">{report.traffic_light?.label}</p>
            {report.submitted_by && (
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Enviado por {report.submitted_by.name}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
        <h2 className="font-semibold mb-3">Resumen</h2>
        <p className="text-sm whitespace-pre-wrap">{report.summary}</p>
      </div>

      {/* Indicators */}
      <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
        <h2 className="font-semibold mb-4">Indicadores Pre/Post</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[hsl(var(--border))]">
                <th className="text-left py-2 font-medium">Indicador</th>
                <th className="text-right py-2 font-medium">Pre</th>
                <th className="text-right py-2 font-medium">Post</th>
                <th className="text-right py-2 font-medium">Cambio</th>
                <th className="text-left py-2 pl-4 font-medium">Unidad</th>
              </tr>
            </thead>
            <tbody>
              {report.indicators.map((ind) => {
                const change = ind.post_value - ind.pre_value;
                const changePercent = ind.pre_value !== 0 ? ((change / ind.pre_value) * 100).toFixed(1) : '---';
                return (
                  <tr key={ind.id} className="border-b border-[hsl(var(--border))] last:border-0">
                    <td className="py-3">{ind.indicator_name}</td>
                    <td className="py-3 text-right font-mono">{ind.pre_value}</td>
                    <td className="py-3 text-right font-mono">{ind.post_value}</td>
                    <td className={`py-3 text-right font-mono ${change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : ''}`}>
                      {change > 0 ? '+' : ''}{change.toFixed(2)} ({changePercent}%)
                    </td>
                    <td className="py-3 pl-4 text-[hsl(var(--muted-foreground))]">{ind.unit}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* File */}
      {report.final_report_file && (
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] p-5">
          <h2 className="font-semibold mb-3">Reporte Final</h2>
          <a
            href={report.final_report_file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-[hsl(var(--primary))] hover:underline"
          >
            <FileText className="w-4 h-4" />
            {report.final_report_file.original_name}
          </a>
        </div>
      )}
    </div>
  );
}
