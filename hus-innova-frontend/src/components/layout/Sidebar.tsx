import { NavLink } from 'react-router';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import {
  LayoutDashboard,
  Lightbulb,
  FolderKanban,
  ClipboardCheck,
  Award,
  BadgeCheck,
  UserCog,
} from 'lucide-react';

const navigation = [
  { name: 'Panel', href: '/', icon: LayoutDashboard },
  { name: 'Propuestas', href: '/proposals', icon: Lightbulb },
  { name: 'Proyectos', href: '/projects', icon: FolderKanban },
];

const adminNavigation = [
  { name: 'Evaluaciones', href: '/evaluations', icon: ClipboardCheck, roles: ['admin', 'innovation_professional', 'committee_evaluator', 'internal_control_chief'] },
  { name: 'Ranking', href: '/evaluations/ranking', icon: Award, roles: ['admin', 'innovation_professional', 'committee_evaluator', 'internal_control_chief'] },
  { name: 'Certificados', href: '/evaluations/certificates', icon: BadgeCheck, roles: ['admin', 'innovation_professional', 'general_user'] },
  { name: 'Usuarios', href: '/admin/users', icon: UserCog, roles: ['admin', 'innovation_professional'] },
];

const EVALUATOR_ONLY_ROLES = ['committee_evaluator', 'internal_control_chief'];

export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const userRoles = user?.roles.map((r) => r.slug) ?? [];
  const isEvaluatorOnly =
    userRoles.length > 0 && userRoles.every((r) => EVALUATOR_ONLY_ROLES.includes(r));
  const mainNavigation = isEvaluatorOnly
    ? navigation.filter((n) => n.name === 'Panel')
    : navigation;

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[hsl(var(--card))] border-r border-[hsl(var(--border))]">
      <div className="flex items-center justify-center h-24 px-4 border-b border-[hsl(var(--border))]">
        <img src="/lgo-hus.png" alt="HUS INNOVA" className="h-50 w-auto object-contain" />
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {mainNavigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.href === '/'}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-[hsl(var(--primary))] text-white'
                  : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}

        {adminNavigation
          .filter((item) => item.roles.some((r) => userRoles.includes(r)))
          .map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[hsl(var(--primary))] text-white'
                    : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-[hsl(var(--foreground))]'
                )
              }
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          ))}
      </nav>

      {user && (
        <NavLink to="/profile" className="p-4 border-t border-[hsl(var(--border))] flex items-center gap-3 hover:bg-[hsl(var(--muted))] transition-colors">
          {user.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-8 h-8 rounded-full object-cover border border-[hsl(var(--border))] shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary)/0.1)] flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-[hsl(var(--primary))]">
                {user.first_name?.[0]}{user.last_name?.[0]}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[hsl(var(--foreground))] truncate">{user.full_name}</p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{user.roles[0]?.name}</p>
          </div>
        </NavLink>
      )}
    </aside>
  );
}
