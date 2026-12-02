import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { DataPolicyModal } from '@/features/auth/components/DataPolicyModal';
import { useAuthStore } from '@/stores/authStore';

export function AppLayout() {
  const { user } = useAuthStore();
  const needsDataPolicy = !!user && !user.data_policy_accepted_at;

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Sidebar />
      <div className="lg:pl-64">
        <Topbar />
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
      {needsDataPolicy && <DataPolicyModal />}
    </div>
  );
}
