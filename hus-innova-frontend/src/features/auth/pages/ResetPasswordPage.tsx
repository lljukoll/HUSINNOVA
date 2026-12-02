import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { authService } from '@/services/auth.service';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import type { AxiosError } from 'axios';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token') ?? '';
  const emailFromUrl = searchParams.get('email') ?? '';

  const [form, setForm] = useState({
    password: '',
    password_confirmation: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.password_confirmation) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authService.resetPassword({
        token,
        institutional_email: emailFromUrl,
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      navigate('/login?reset=success');
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message ?? 'Error al restablecer la contraseña');
    } finally {
      setLoading(false);
    }
  };

  if (!token || !emailFromUrl) {
    return (
      <div className="text-center">
        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
          Enlace inválido. Por favor solicita un nuevo correo de restablecimiento.
        </p>
        <Link to="/forgot-password" className="text-sm text-[hsl(var(--primary))] hover:underline font-medium">
          Solicitar nuevo enlace
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-2 text-[hsl(var(--foreground))]">
        Nueva contraseña
      </h2>
      <p className="text-sm text-center text-[hsl(var(--muted-foreground))] mb-6">
        Escribe tu nueva contraseña para la cuenta{' '}
        <span className="font-medium text-[hsl(var(--foreground))]">{emailFromUrl}</span>.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Nueva contraseña <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:border-transparent"
            placeholder="Mínimo 8 caracteres"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1">
            Confirmar contraseña <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password_confirmation}
            onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:border-transparent"
            placeholder="Repite la contraseña"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <LoadingSpinner size="sm" /> : 'Restablecer contraseña'}
        </button>
      </form>
    </div>
  );
}
