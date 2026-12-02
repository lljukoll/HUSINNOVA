<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Project $project): bool
    {
        return $user->isMemberOf($project)
            || $user->isAdmin()
            || $user->isInnovationProfessional();
    }

    public function manage(User $user, Project $project): bool
    {
        return $user->isLeaderOf($project) || $user->isAdmin();
    }

    public function addLogbookEntry(User $user, Project $project): bool
    {
        return $user->isMemberOf($project);
    }
}
