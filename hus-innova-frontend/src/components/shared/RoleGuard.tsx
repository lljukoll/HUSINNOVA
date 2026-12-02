import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/stores/authStore';

interface RoleGuardProps {
  allowedRoles: string[];
}

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);

  if (!user) return <Navigate to="/login" replace />;

  const hasRole = user.roles.some((r) => allowedRoles.includes(r.slug));

  if (!hasRole) return <Navigate to="/" replace />;

  return <Outlet />;
}
