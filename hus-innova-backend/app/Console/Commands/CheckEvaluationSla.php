<?php

namespace App\Console\Commands;

use App\Enums\EvaluationStatus;
use App\Models\Evaluation;
use App\Models\User;
use App\Notifications\EvaluationSlaBreached;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Notification;

class CheckEvaluationSla extends Command
{
    protected $signature = 'evaluations:check-sla';

    protected $description = 'Mark evaluations whose SLA deadline has passed, disable them, and notify all parties';

    public function handle(): int
    {
        $breached = Evaluation::query()
            ->whereNotNull('sla_deadline')
            ->where('sla_deadline', '<', now())
            ->where('sla_breached', false)
            ->whereNotIn('status', [
                EvaluationStatus::Completed->value,
                EvaluationStatus::Expired->value,
                EvaluationStatus::Blocked->value, // COI-blocked evaluations are intentionally skipped
            ])
            ->with(['evaluator', 'project.proposal'])
            ->get();

        if ($breached->isEmpty()) {
            $this->info('No evaluations with breached SLA found.');
            return self::SUCCESS;
        }

        $professionals = User::whereHas('roles', fn ($q) =>
                $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->where('is_active', true)
            ->get();

        foreach ($breached as $evaluation) {
            $evaluation->update([
                'sla_breached' => true,
                'status'       => EvaluationStatus::Expired,
                'is_blocked'   => true,
            ]);

            if ($evaluation->evaluator) {
                $evaluation->evaluator->notify(new EvaluationSlaBreached($evaluation));
            }

            // Only admins/professionals can reactivate expired evaluations
            if ($professionals->isNotEmpty()) {
                Notification::send($professionals, new EvaluationSlaBreached($evaluation));
            }

            $projectName = $evaluation->project?->proposal?->title
                ?? $evaluation->project?->name
                ?? "ID {$evaluation->id}";

            $this->line("  Expired: evaluation #{$evaluation->id} — {$projectName}");
        }

        $this->info("Processed {$breached->count()} expired evaluation(s).");

        return self::SUCCESS;
    }
}
