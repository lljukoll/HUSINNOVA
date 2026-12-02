import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

const STEPS = [
  'Información Básica',
  'Problema y Solución',
  'Enfoque de Innovación',
  'Proceso y Cronograma',
  'Dimensiones de Valor',
  'Tipo de Innovación e Impacto',
  'Obstáculos',
  'Recursos y Talento',
  'Matriz de Valor e Impacto',
];

interface Props {
  currentStep: number;
}

export function WizardStepIndicator({ currentStep }: Props) {
  return (
    <nav className="mb-8">
      <ol className="flex items-center gap-2 overflow-x-auto pb-2">
        {STEPS.map((label, index) => {
          const stepNum = index + 1;
          const isCompleted = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;

          return (
            <li key={stepNum} className="flex items-center gap-2 shrink-0">
              <div
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold border-2 transition-colors',
                  isCompleted && 'bg-[hsl(var(--primary))] border-[hsl(var(--primary))] text-white',
                  isCurrent && 'border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-white',
                  !isCompleted && !isCurrent && 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] bg-white'
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
              </div>
              <span
                className={cn(
                  'text-xs font-medium hidden xl:inline',
                  isCurrent ? 'text-[hsl(var(--foreground))]' : 'text-[hsl(var(--muted-foreground))]'
                )}
              >
                {label}
              </span>
              {stepNum < STEPS.length && (
                <div className={cn('w-6 h-0.5', isCompleted ? 'bg-[hsl(var(--primary))]' : 'bg-[hsl(var(--border))]')} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
