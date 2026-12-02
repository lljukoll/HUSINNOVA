import { useState } from 'react';
import { Link } from 'react-router';
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useProposals, useDeleteProposal } from '@/hooks/useProposals';
import { ProposalStatusBadge } from '../components/ProposalStatusBadge';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ROUTES } from '@/config/routes';
import { formatDate } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import type { ProposalFilters } from '@/types/proposal.types';

const ROLES_WITHOUT_CREATE = ['innovation_professional', 'committee_evaluator', 'internal_control_chief'];

export function ProposalListPage() {
  const [filters, setFilters] = useState<ProposalFilters>({ page: 1, per_page: 10 });
  const [searchInput, setSearchInput] = useState('');

  const user = useAuthStore((s) => s.user);
  const canCreate = !user?.roles?.some((r: { slug: string }) => ROLES_WITHOUT_CREATE.includes(r.slug));

  const { data, isLoading } = useProposals(filters);
  const deleteMutation = useDeleteProposal();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, search: searchInput || undefined, page: 1 }));
  };

  const handleDelete = (id: number, title: string) => {
    if (!confirm(`¿Eliminar la propuesta "${title}"?`)) return;
    deleteMutation.mutate(id, {
      onSuccess: () => toast.success('Propuesta eliminada exitosamente'),
      onError: () => toast.error('Error al eliminar la propuesta'),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Propuestas de Innovación</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Gestiona tus propuestas de innovación institucional
          </p>
        </div>
        {canCreate && (
          <Link
            to={ROUTES.PROPOSAL_CREATE}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Nueva Propuesta
          </Link>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Buscar por título..."
              className="w-full pl-10 pr-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90"
          >
            Buscar
          </button>
        </form>

        <select
          value={filters.status ?? ''}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value || undefined, page: 1 }))}
          className="px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]"
        >
          <option value="">Todos los estados</option>
          <option value="draft">Borrador</option>
          <option value="submitted">Enviada</option>
          <option value="under_review">En Revisión</option>
          <option value="accepted">Aceptada</option>
          <option value="rejected">Rechazada</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : !data?.data.length ? (
        <div className="text-center py-12 bg-white rounded-lg border border-[hsl(var(--border))]">
          <p className="text-[hsl(var(--muted-foreground))]">No se encontraron propuestas.</p>
          {canCreate && (
            <Link
              to={ROUTES.PROPOSAL_CREATE}
              className="inline-flex items-center gap-2 mt-4 text-sm font-medium text-[hsl(var(--primary))] hover:underline"
            >
              <Plus className="w-4 h-4" />
              Crear tu primera propuesta
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-[hsl(var(--border))] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Título</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Estado</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Proceso</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Fecha</th>
                  <th className="text-right px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {data.data.map((proposal) => (
                  <tr key={proposal.id} className="hover:bg-[hsl(var(--muted))] transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-[hsl(var(--foreground))]">{proposal.title}</p>
                        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 line-clamp-1">
                          {proposal.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <ProposalStatusBadge status={proposal.status} label={proposal.status_label} />
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">
                      {proposal.hospital_process?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">
                      {formatDate(proposal.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={ROUTES.PROPOSAL_DETAIL.replace(':proposalId', String(proposal.id))}
                          className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                          title="Ver detalle"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        {proposal.status === 'draft' && (
                          <>
                            <Link
                              to={`/proposals/${proposal.id}/edit`}
                              className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                              title="Editar"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>
                            <button
                              onClick={() => handleDelete(proposal.id, proposal.title)}
                              className="p-2 rounded-lg hover:bg-red-50 text-[hsl(var(--muted-foreground))] hover:text-red-600"
                              title="Eliminar"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.meta && data.meta.last_page > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-[hsl(var(--border))]">
              <p className="text-sm text-[hsl(var(--muted-foreground))]">
                Mostrando {data.meta.from}–{data.meta.to} de {data.meta.total}
              </p>
              <div className="flex gap-1">
                {Array.from({ length: data.meta.last_page }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setFilters((prev) => ({ ...prev, page }))}
                    className={`px-3 py-1 rounded text-sm ${
                      page === data.meta!.current_page
                        ? 'bg-[hsl(var(--primary))] text-white'
                        : 'hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
