import { useState } from 'react';
import { Link } from 'react-router';
import { authService } from '@/services/auth.service';
import { LoadingSpinner } from '@/components/shared/LoadingSpinner';
import { CheckCircle2 } from 'lucide-react';
import type { AxiosError } from 'axios';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message ?? 'Error al enviar el correo');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-green-600" />
          </div>
        </div>
        <h2 className="text-xl font-semibold text-[hsl(var(--foreground))] mb-2">
          Correo enviado
        </h2>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">
          Si el correo <span className="font-medium text-[hsl(var(--foreground))]">{email}</span> está registrado,
          recibirás un enlace para restablecer tu contraseña en los próximos minutos.
        </p>
        <Link
          to="/login"
          className="text-sm text-[hsl(var(--primary))] hover:underline font-medium"
        >
          Volver al inicio de sesión
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-center mb-2 text-[hsl(var(--foreground))]">
        Olvidé mi contraseña
      </h2>
      <p className="text-sm text-center text-[hsl(var(--muted-foreground))] mb-6">
        Ingresa tu correo institucional y te enviaremos un enlace para restablecer tu contraseña.
      </p>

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
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-[hsl(var(--input))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:border-transparent"
            placeholder="correo@hus.gov.co"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-[hsl(var(--primary))] text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <LoadingSpinner size="sm" /> : 'Enviar enlace'}
        </button>
      </form>

      <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-4">
        <Link to="/login" className="text-[hsl(var(--primary))] hover:underline font-medium">
          Volver al inicio de sesión
        </Link>
      </p>
    </div>
  );
}
