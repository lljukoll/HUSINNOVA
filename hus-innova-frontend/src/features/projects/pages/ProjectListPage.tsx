import { Link } from 'react-router';
import { FolderKanban, Users, BookOpen, Eye } from 'lucide-react';
import { useProjects } from '@/hooks/useProjects';
import { ProgressTracker } from '../components/ProgressTracker';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { ROUTES } from '@/config/routes';

export function ProjectListPage() {
  const { data, isLoading } = useProjects();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Proyectos</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          Tus proyectos de innovación activos
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : !data?.data.length ? (
        <div className="text-center py-12 bg-white rounded-lg border border-[hsl(var(--border))]">
          <FolderKanban className="w-12 h-12 mx-auto text-[hsl(var(--muted-foreground))] mb-3" />
          <p className="text-[hsl(var(--muted-foreground))]">No tienes proyectos activos.</p>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
            Los proyectos se crean a partir de propuestas aceptadas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.data.map((project) => (
            <Link
              key={project.id}
              to={ROUTES.PROJECT_DASHBOARD.replace(':projectId', String(project.id))}
              className="bg-white rounded-lg border border-[hsl(var(--border))] p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-[hsl(var(--foreground))] line-clamp-2">{project.name}</h3>
                <Eye className="w-4 h-4 text-[hsl(var(--muted-foreground))] shrink-0 ml-2" />
              </div>

              <ProgressTracker currentOrder={project.progress_order} />

              <div className="flex items-center gap-4 mt-4 text-xs text-[hsl(var(--muted-foreground))]">
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  {project.members_count ?? 0} miembros
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  {project.logbook_entries_count ?? 0} entradas
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
