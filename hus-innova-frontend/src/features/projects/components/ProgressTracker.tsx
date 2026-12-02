import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { PROJECT_PHASES } from '@/config/constants';

interface Props {
  currentOrder: number;
}

export function ProgressTracker({ currentOrder }: Props) {
  return (
    <div className="flex items-center gap-1">
      {PROJECT_PHASES.map((phase, i) => {
        const isCompleted = phase.order < currentOrder;
        const isCurrent = phase.order === currentOrder;

        return (
          <div key={phase.key} className="flex items-center gap-1">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold border-2',
                  isCompleted && 'bg-green-500 border-green-500 text-white',
                  isCurrent && 'border-[hsl(var(--primary))] text-[hsl(var(--primary))] bg-white',
                  !isCompleted && !isCurrent && 'border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] bg-white'
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : phase.order}
              </div>
              <span className={cn('text-[10px] mt-1 text-center', isCurrent ? 'font-semibold text-[hsl(var(--foreground))]' : 'text-[hsl(var(--muted-foreground))]')}>
                {phase.label}
              </span>
            </div>
            {i < PROJECT_PHASES.length - 1 && (
              <div className={cn('w-8 h-0.5 mb-5', isCompleted ? 'bg-green-500' : 'bg-[hsl(var(--border))]')} />
            )}
          </div>
        );
      })}
    </div>
  );
}
