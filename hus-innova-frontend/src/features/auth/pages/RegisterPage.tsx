import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/auth.service';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { ApiError } from '@/types/api.types';
import { AxiosError } from 'axios';

export function RegisterPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    institutional_email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    position: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});

    try {
      const data = await authService.register(form);
      setAuth(data.token, data.user);
      navigate('/');
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      if (axiosError.response?.data?.errors) {
        setFieldErrors(axiosError.response.data.errors);
      }
      setError(axiosError.response?.data?.message ?? 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  const getFieldError = (field: string) => fieldErrors[field]?.[0];

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-6 text-[hsl(var(--foreground))]">
        Crear cuenta
      </h2>

      {error && !Object.keys(fieldErrors).length && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
              Nombre
            </label>
            <input
              type="text"
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            />
            {getFieldError('first_name') && <p className="text-xs text-red-500 mt-1">{getFieldError('first_name')}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
              Apellido
            </label>
            <input
              type="text"
              required
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            />
            {getFieldError('last_name') && <p className="text-xs text-red-500 mt-1">{getFieldError('last_name')}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Correo institucional
          </label>
          <input
            type="email"
            required
            value={form.institutional_email}
            onChange={(e) => setForm({ ...form, institutional_email: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            placeholder="correo@hus.gov.co"
          />
          {getFieldError('institutional_email') && <p className="text-xs text-red-500 mt-1">{getFieldError('institutional_email')}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Cargo
          </label>
          <input
            type="text"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
            placeholder="Ej: Enfermero, Ingeniero de sistemas..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Contraseña
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
          />
          {getFieldError('password') && <p className="text-xs text-red-500 mt-1">{getFieldError('password')}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Confirmar contraseña
          </label>
          <input
            type="password"
            required
            value={form.password_confirmation}
            onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <LoadingSpinner size="sm" /> : 'Registrarse'}
        </button>
      </form>

      <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-4">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="text-[hsl(var(--primary))] hover:underline font-medium">
          Iniciar sesión
        </Link>
      </p>
    </div>
  );
}
