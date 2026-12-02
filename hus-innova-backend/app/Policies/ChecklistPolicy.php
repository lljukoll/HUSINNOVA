<?php

namespace App\Policies;

use App\Models\Checklist;
use App\Models\Project;
use App\Models\User;

class ChecklistPolicy
{
    /**
     * View: project members, admin, innovation professional.
     */
    public function view(User $user, Checklist $checklist): bool
    {
        return $user->isAdmin()
            || $user->isInnovationProfessional()
            || $checklist->project->activeMembers()->where('user_id', $user->id)->exists();
    }

    /**
     * Create/review: only innovation professional or admin.
     */
    public function create(User $user, Project $project): bool
    {
        return $user->isAdmin() || $user->isInnovationProfessional();
    }

    /**
     * Update items: only the assigned reviewer or admin.
     */
    public function update(User $user, Checklist $checklist): bool
    {
        return $user->isAdmin() || $user->id === $checklist->reviewer_user_id;
    }

    /**
     * Return for adjustments: reviewer or admin.
     */
    public function returnForAdjustments(User $user, Checklist $checklist): bool
    {
        return $user->isAdmin() || $user->id === $checklist->reviewer_user_id;
    }
}
