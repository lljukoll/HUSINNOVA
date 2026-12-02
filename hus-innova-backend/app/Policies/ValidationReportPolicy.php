<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;
use App\Models\ValidationReport;

class ValidationReportPolicy
{
    /**
     * View: project members, admin, or innovation professional.
     */
    public function view(User $user, ValidationReport $report): bool
    {
        return $user->isAdmin()
            || $user->isInnovationProfessional()
            || $report->project->activeMembers()->where('user_id', $user->id)->exists();
    }

    /**
     * Create: project leader or admin.
     */
    public function create(User $user, Project $project): bool
    {
        return $user->isAdmin() || $user->isLeaderOf($project);
    }

    /**
     * Update: project leader or admin, only before submission.
     */
    public function update(User $user, ValidationReport $report): bool
    {
        if ($report->submitted_at) {
            return false;
        }

        return $user->isAdmin() || $user->isLeaderOf($report->project);
    }

    /**
     * Submit: project leader or admin, only unsubmitted.
     */
    public function submit(User $user, ValidationReport $report): bool
    {
        if ($report->submitted_at) {
            return false;
        }

        return $user->isAdmin() || $user->isLeaderOf($report->project);
    }
}
