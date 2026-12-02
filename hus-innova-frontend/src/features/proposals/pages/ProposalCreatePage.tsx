import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { ProposalWizard } from '../components/ProposalWizard';
import { ROUTES } from '@/config/routes';

export function ProposalCreatePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to={ROUTES.PROPOSALS}
          className="p-2 rounded-lg hover:bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Nueva Propuesta</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))]">Completa todos los pasos para registrar tu propuesta</p>
        </div>
      </div>
      <ProposalWizard />
    </div>
  );
}
