import { useState, useEffect, useRef } from 'react';
import { User, Lock, CheckCircle2, Camera, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useUpdateProfile, useUpdatePassword, useUploadAvatar, useDeleteAvatar } from '@/hooks/useUsers';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useUpdateProfile();
  const updatePassword = useUpdatePassword();
  const uploadAvatar = useUploadAvatar();
  const deleteAvatar = useDeleteAvatar();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState({
    first_name: user?.first_name ?? '',
    last_name:  user?.last_name ?? '',
    phone:      user?.phone ?? '',
    position:   user?.position ?? '',
  });

  const [pwd, setPwd] = useState({
    current_password:      '',
    password:              '',
    password_confirmation: '',
  });

  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setProfile({
        first_name: user.first_name ?? '',
        last_name:  user.last_name ?? '',
        phone:      user.phone ?? '',
        position:   user.position ?? '',
      });
    }
  }, [user]);

  const handleSaveProfile = () => {
    if (!profile.first_name || !profile.last_name) {
      toast.error('El nombre y apellido son obligatorios');
      return;
    }
    updateProfile.mutate(profile, {
      onSuccess: () => {
        toast.success('Perfil actualizado exitosamente');
        setProfileSaved(true);
        setTimeout(() => setProfileSaved(false), 3000);
      },
      onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Error al actualizar perfil'),
    });
  };

  const handleChangePassword = () => {
    if (!pwd.current_password || !pwd.password || !pwd.password_confirmation) {
      toast.error('Completa todos los campos de contraseña');
      return;
    }
    if (pwd.password !== pwd.password_confirmation) {
      toast.error('Las contraseñas no coinciden');
      return;
    }
    if (pwd.password.length < 8) {
      toast.error('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    updatePassword.mutate(pwd, {
      onSuccess: () => {
        toast.success('Contraseña actualizada exitosamente');
        setPwd({ current_password: '', password: '', password_confirmation: '' });
      },
      onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Error al cambiar contraseña'),
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(file.type)) {
      toast.error('Formato no soportado. Usa JPG, PNG o WEBP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('La imagen no puede superar 3 MB.');
      return;
    }

    uploadAvatar.mutate(file, {
      onSuccess: () => toast.success('Foto de perfil actualizada'),
      onError: (err: any) => toast.error(err?.response?.data?.message ?? 'Error al subir la foto'),
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDeleteAvatar = () => {
    if (!user?.avatar_url) return;
    if (!confirm('¿Eliminar tu foto de perfil?')) return;
    deleteAvatar.mutate(undefined, {
      onSuccess: () => toast.success('Foto eliminada'),
      onError: () => toast.error('Error al eliminar la foto'),
    });
  };

  const inputClass = "w-full px-3 py-2 border border-[hsl(var(--border))] rounded-lg text-sm bg-[hsl(var(--background))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mi Perfil</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">Administra tu información personal y contraseña</p>
      </div>

      {/* Avatar + role info */}
      <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-5 flex items-center gap-4">
        <div className="relative shrink-0 group">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-20 h-20 rounded-full object-cover border-2 border-[hsl(var(--border))]"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[hsl(var(--primary)/0.1)] flex items-center justify-center">
              <span className="text-2xl font-bold text-[hsl(var(--primary))]">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadAvatar.isPending}
            className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[hsl(var(--primary))] text-white flex items-center justify-center shadow-md hover:opacity-90 disabled:opacity-50"
            title="Cambiar foto"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-lg font-semibold truncate">{user?.full_name}</p>
          <p className="text-sm text-[hsl(var(--muted-foreground))] truncate">{user?.institutional_email}</p>
          <div className="flex flex-wrap gap-1 mt-1.5">
            {user?.roles?.map((r: any) => (
              <span key={r.slug} className="px-2 py-0.5 bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] rounded-full text-xs font-medium">
                {r.name}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-[hsl(var(--muted-foreground))]">
            <span>JPG, PNG o WEBP · máx. 3 MB</span>
            {user?.avatar_url && (
              <button
                type="button"
                onClick={handleDeleteAvatar}
                disabled={deleteAvatar.isPending}
                className="flex items-center gap-1 text-red-600 hover:underline disabled:opacity-50"
              >
                <Trash2 className="w-3 h-3" />
                Eliminar foto
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
        <h2 className="font-semibold flex items-center gap-2 mb-5">
          <User className="w-5 h-5 text-[hsl(var(--primary))]" />
          Información Personal
        </h2>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Nombre <span className="text-red-500">*</span></label>
              <input value={profile.first_name}
                onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Apellido <span className="text-red-500">*</span></label>
              <input value={profile.last_name}
                onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Correo institucional</label>
            <input value={user?.institutional_email ?? ''} disabled
              className={`${inputClass} opacity-50 cursor-not-allowed`} />
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">El correo no puede modificarse.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="Ej. 3001234567"
                className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Cargo</label>
              <input value={profile.position}
                onChange={(e) => setProfile({ ...profile, position: e.target.value })}
                placeholder="Ej. Enfermero Jefe"
                className={inputClass} />
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-5">
          <button
            onClick={handleSaveProfile}
            disabled={updateProfile.isPending}
            className="flex items-center gap-2 px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {profileSaved
              ? <><CheckCircle2 className="w-4 h-4" /> Guardado</>
              : updateProfile.isPending ? 'Guardando...' : 'Guardar cambios'
            }
          </button>
        </div>
      </div>

      {/* Password form */}
      <div className="bg-[hsl(var(--card))] rounded-xl border border-[hsl(var(--border))] p-6">
        <h2 className="font-semibold flex items-center gap-2 mb-5">
          <Lock className="w-5 h-5 text-[hsl(var(--primary))]" />
          Cambiar Contraseña
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Contraseña actual</label>
            <input type="password" value={pwd.current_password}
              onChange={(e) => setPwd({ ...pwd, current_password: e.target.value })}
              className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nueva contraseña</label>
            <input type="password" value={pwd.password}
              onChange={(e) => setPwd({ ...pwd, password: e.target.value })}
              placeholder="Mínimo 8 caracteres"
              className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirmar nueva contraseña</label>
            <input type="password" value={pwd.password_confirmation}
              onChange={(e) => setPwd({ ...pwd, password_confirmation: e.target.value })}
              className={inputClass} />
          </div>
        </div>

        <div className="flex justify-end mt-5">
          <button
            onClick={handleChangePassword}
            disabled={updatePassword.isPending}
            className="px-4 py-2 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {updatePassword.isPending ? 'Actualizando...' : 'Actualizar contraseña'}
          </button>
        </div>
      </div>
    </div>
  );
}
