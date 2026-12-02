import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/stores/authStore';

export function AuthLayout() {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-200 dark:bg-[hsl(var(--background))] p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center -mb-15">
          <img src="/lgo-hus.png" alt="HUS INNOVA" className="h-80 w-auto object-contain" />
        </div>

        {/* Card */}
        <div className="bg-[hsl(var(--card))] rounded-xl shadow-sm border border-[hsl(var(--border))] p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
