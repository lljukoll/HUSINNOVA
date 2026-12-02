<?php

namespace App\Services;

use App\Enums\ProjectProgressState;
use App\Enums\ProposalStatus;
use App\Exceptions\InvalidStateTransitionException;
use App\Models\Project;
use App\Models\ProjectMember;
use App\Models\Proposal;
use Illuminate\Support\Str;

class ProposalStateMachine
{
    /**
     * Allowed state transitions.
     */
    private static array $transitions = [
        'draft'          => ['submitted'],
        'submitted'      => ['under_review'],
        'under_review'   => ['accepted', 'rejected'],
        'accepted'       => ['in_progress'],
        'in_progress'    => ['prototyping'],
        'prototyping'    => ['validation'],
        'validation'     => ['finished'],
        'finished'       => ['in_checklist'],
        'in_checklist'   => ['in_adjustments', 'in_evaluation'],
        'in_adjustments' => ['in_checklist'],
        'in_evaluation'  => ['evaluated'],
        'evaluated'      => ['recognized'],
    ];

    public static function canTransitionTo(Proposal $proposal, ProposalStatus $newStatus): bool
    {
        $currentStatus = $proposal->status->value;
        $allowed = self::$transitions[$currentStatus] ?? [];

        return in_array($newStatus->value, $allowed);
    }

    public static function transitionTo(Proposal $proposal, ProposalStatus $newStatus): Proposal
    {
        if (!self::canTransitionTo($proposal, $newStatus)) {
            throw new InvalidStateTransitionException(
                "No se puede cambiar de '{$proposal->status->label()}' a '{$newStatus->label()}'."
            );
        }

        $proposal->status = $newStatus;

        // Set timestamps for key transitions
        match ($newStatus) {
            ProposalStatus::Submitted => $proposal->submitted_at = now(),
            ProposalStatus::Accepted  => $proposal->accepted_at = now(),
            ProposalStatus::Rejected  => $proposal->rejected_at = now(),
            default => null,
        };

        $proposal->save();

        // Auto-create project when proposal is accepted
        if ($newStatus === ProposalStatus::Accepted) {
            self::createProjectFromProposal($proposal);
        }

        return $proposal;
    }

    private static function createProjectFromProposal(Proposal $proposal): void
    {
        $project = Project::create([
            'proposal_id' => $proposal->id,
            'name' => $proposal->title,
            'slug' => Str::slug($proposal->title) . '-' . Str::random(6),
            'progress_state' => ProjectProgressState::TeamFormed,
        ]);

        // Add proposal leader as project leader
        ProjectMember::create([
            'project_id' => $project->id,
            'user_id' => $proposal->leader_user_id,
            'role' => 'leader',
            'joined_at' => now(),
            'is_active' => true,
        ]);
    }

    public static function allowedTransitions(Proposal $proposal): array
    {
        $currentStatus = $proposal->status->value;
        return self::$transitions[$currentStatus] ?? [];
    }
}
