import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/auth.service';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { ApiError } from '@/types/api.types';
import { AxiosError } from 'axios';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const resetSuccess = searchParams.get('reset') === 'success';
  const [form, setForm] = useState({
    institutional_email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await authService.login(form);
      setAuth(data.token, data.user);
      navigate('/');
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      setError(
        axiosError.response?.data?.message ?? 'Error al iniciar sesión'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-6 text-[hsl(var(--foreground))]">
        Iniciar Sesión
      </h2>

      {resetSuccess && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">
          Contraseña restablecida exitosamente. Inicia sesión con tu nueva contraseña.
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Correo institucional
          </label>
          <input
            type="email"
            required
            value={form.institutional_email}
            onChange={(e) => setForm({ ...form, institutional_email: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:border-transparent"
            placeholder="correo@hus.gov.co"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Contraseña
          </label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:border-transparent"
            placeholder="********"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <LoadingSpinner size="sm" /> : 'Ingresar'}
        </button>
      </form>

      <div className="mt-4 space-y-2 text-center">
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          <Link to="/forgot-password" className="text-[hsl(var(--primary))] hover:underline font-medium">
            ¿Olvidaste tu contraseña?
          </Link>
        </p>
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          ¿No tienes cuenta?{' '}
          <Link to="/register" className="text-[hsl(var(--primary))] hover:underline font-medium">
            Registrarse
          </Link>
        </p>
      </div>
    </div>
  );
}
