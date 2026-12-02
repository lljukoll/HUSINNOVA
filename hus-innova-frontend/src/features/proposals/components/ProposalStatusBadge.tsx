import { cn } from '@/lib/utils';
import { PROPOSAL_STATUS_LABELS } from '@/config/constants';

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  submitted: 'bg-blue-100 text-blue-700',
  under_review: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  in_progress: 'bg-indigo-100 text-indigo-700',
  prototyping: 'bg-purple-100 text-purple-700',
  validation: 'bg-orange-100 text-orange-700',
  finished: 'bg-emerald-100 text-emerald-700',
  in_checklist: 'bg-cyan-100 text-cyan-700',
  in_adjustments: 'bg-amber-100 text-amber-700',
  in_evaluation: 'bg-violet-100 text-violet-700',
  evaluated: 'bg-teal-100 text-teal-700',
  recognized: 'bg-lime-100 text-lime-800',
};

interface Props {
  status: string;
  label?: string;
}

export function ProposalStatusBadge({ status, label }: Props) {
  const displayLabel = label ?? PROPOSAL_STATUS_LABELS[status] ?? status;

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        statusColors[status] ?? 'bg-gray-100 text-gray-700'
      )}
    >
      {displayLabel}
    </span>
  );
}
