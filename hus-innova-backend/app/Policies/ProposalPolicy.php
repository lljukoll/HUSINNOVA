<?php

namespace App\Policies;

use App\Enums\ProposalStatus;
use App\Models\Proposal;
use App\Models\User;

class ProposalPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Proposal $proposal): bool
    {
        // Owner, admin, or innovation professional can view
        return $user->id === $proposal->leader_user_id
            || $user->isAdmin()
            || $user->isInnovationProfessional();
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Proposal $proposal): bool
    {
        // Only owner can edit, and only while in draft
        return $user->id === $proposal->leader_user_id
            && $proposal->status === ProposalStatus::Draft;
    }

    public function delete(User $user, Proposal $proposal): bool
    {
        // Only owner can delete, and only while in draft
        return $user->id === $proposal->leader_user_id
            && $proposal->status === ProposalStatus::Draft;
    }

    public function submit(User $user, Proposal $proposal): bool
    {
        return $user->id === $proposal->leader_user_id
            && $proposal->status === ProposalStatus::Draft;
    }

    public function review(User $user, Proposal $proposal): bool
    {
        return $user->isAdmin() || $user->isInnovationProfessional();
    }
}
