import { useState } from 'react';
import { Search, UserPlus, X, CheckCircle2, XCircle, Shield, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { useUsers, useUserRoles, useUserProcesses, useCreateUser, useUpdateUser } from '@/hooks/useUsers';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { formatDate } from '@/lib/utils';
import type { UserListItem } from '@/types/user.types';

const ROLE_COLORS: Record<string, string> = {
  admin:                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  innovation_professional:'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  committee_evaluator:    'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  internal_control_chief: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  general_user:           'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

function UserModal({
  user,
  onClose,
}: {
  user: UserListItem | null;
  onClose: () => void;
}) {
  const isEdit = !!user;
  const { data: rolesData } = useUserRoles();
  const { data: processesData } = useUserProcesses();
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();

  const [form, setForm] = useState({
    first_name:           user?.first_name ?? '',
    last_name:            user?.last_name ?? '',
    institutional_email:  user?.institutional_email ?? '',
    password:             '',
    phone:                user?.phone ?? '',
    position:             user?.position ?? '',
    hospital_process_id:  user?.hospital_process?.id ?? null as number | null,
    is_active:            user?.is_active ?? true,
    role_slugs:           user?.roles.map((r) => r.slug) ?? ['general_user'],
  });

  const toggleRole = (slug: string) => {
    setForm((prev) => ({
      ...prev,
      role_slugs: prev.role_slugs.includes(slug)
        ? prev.role_slugs.filter((s) => s !== slug)
        : [...prev.role_slugs, slug],
    }));
  };

  const handleSubmit = () => {
    if (!form.first_name || !form.last_name || !form.institutional_email) {
      toast.error('Completa los campos obligatorios');
      return;
    }
    if (!isEdit && !form.password) {
      toast.error('La contraseña es obligatoria');
      return;
    }
    if (form.role_slugs.length === 0) {
      toast.error('Asigna al menos un rol');
      return;
    }

    if (isEdit) {
      updateMutation.mutate(
        { id: user!.id, payload: { ...form } },
        {
          onSuccess: () => { toast.success('Usuario actualizado'); onClose(); },
          onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Error al actualizar'),
        }
      );
    } else {
      createMutation.mutate(
        { ...form },
        {
          onSuccess: () => { toast.success('Usuario creado exitosamente'); onClose(); },
          onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Error al crear usuario'),
        }
      );
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-[hsl(var(--card))] rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[hsl(var(--border))]">
          <h2 className="text-lg font-semibold">{isEdit ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[hsl(var(--muted))]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre <span className="text-red-500">*</span></label>
              <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Apellido <span className="text-red-500">*</span></label>
              <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Correo institucional <span className="text-red-500">*</span></label>
            <input type="email" value={form.institutional_email}
              onChange={(e) => setForm({ ...form, institutional_email: e.target.value })}
              disabled={isEdit}
              className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] disabled:opacity-50 disabled:cursor-not-allowed" />
          </div>

          {!isEdit && (
            <div>
              <label className="block text-sm font-medium mb-1">Contraseña <span className="text-red-500">*</span></label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]" />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cargo</label>
              <input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Proceso institucional</label>
            <select
              value={form.hospital_process_id ?? ''}
              onChange={(e) => setForm({ ...form, hospital_process_id: e.target.value ? Number(e.target.value) : null })}
              className="w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            >
              <option value="">Sin proceso asignado</option>
              {processesData?.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Roles <span className="text-red-500">*</span></label>
            <div className="flex flex-wrap gap-2">
              {rolesData?.map((role) => (
                <button
                  key={role.slug}
                  type="button"
                  onClick={() => toggleRole(role.slug)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-colors ${
                    form.role_slugs.includes(role.slug)
                      ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-white'
                      : 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-[hsl(var(--primary))]'
                  }`}
                >
                  {role.name}
                </button>
              ))}
            </div>
          </div>

          {isEdit && (
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">Estado de la cuenta</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))]">Las cuentas inactivas no pueden iniciar sesión</p>
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, is_active: !form.is_active })}
                className={`relative w-11 h-6 rounded-full transition-colors ${form.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t border-[hsl(var(--border))]">
          <button onClick={onClose} className="px-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm hover:bg-[hsl(var(--muted))]">
            Cancelar
          </button>
          <button onClick={handleSubmit} disabled={isPending}
            className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50">
            {isPending ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [modalUser, setModalUser] = useState<UserListItem | null | undefined>(undefined);

  const { data, isLoading } = useUsers(debouncedSearch || undefined);
  const users = data?.data ?? [];

  const handleSearch = (val: string) => {
    setSearch(val);
    clearTimeout((window as any).__searchTimeout);
    (window as any).__searchTimeout = setTimeout(() => setDebouncedSearch(val), 400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            {data?.total ?? 0} usuarios registrados
          </p>
        </div>
        <button
          onClick={() => setModalUser(null)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90"
        >
          <UserPlus className="w-4 h-4" /> Nuevo Usuario
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))]" />
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Buscar por nombre, correo o cargo..."
          className="w-full pl-9 pr-4 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--card))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))]">
          <p className="text-[hsl(var(--muted-foreground))]">No se encontraron usuarios.</p>
        </div>
      ) : (
        <div className="bg-[hsl(var(--card))] rounded-lg border border-[hsl(var(--border))] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.5)]">
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Usuario</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))] hidden md:table-cell">Cargo</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))]">Roles</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))] hidden sm:table-cell">Estado</th>
                  <th className="text-left px-4 py-3 font-medium text-[hsl(var(--muted-foreground))] hidden lg:table-cell">Registro</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-[hsl(var(--muted)/0.3)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[hsl(var(--primary)/0.1)] flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-[hsl(var(--primary))]">
                            {user.first_name[0]}{user.last_name[0]}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{user.full_name}</p>
                          <p className="text-xs text-[hsl(var(--muted-foreground))]">{user.institutional_email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--muted-foreground))] hidden md:table-cell">
                      <div>{user.position ?? '—'}</div>
                      {user.hospital_process && (
                        <div className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5 truncate max-w-[160px]">{user.hospital_process.name}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {user.roles.map((role) => (
                          <span key={role.slug} className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLORS[role.slug] ?? ROLE_COLORS.general_user}`}>
                            {role.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      {user.is_active ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-600">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-red-500">
                          <XCircle className="w-3.5 h-3.5" /> Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[hsl(var(--muted-foreground))] hidden lg:table-cell">
                      {formatDate(user.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setModalUser(user)}
                        className="p-1.5 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalUser !== undefined && (
        <UserModal user={modalUser} onClose={() => setModalUser(undefined)} />
      )}
    </div>
  );
}
