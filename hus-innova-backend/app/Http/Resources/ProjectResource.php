<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'uuid'           => $this->uuid,
            'name'           => $this->name,
            'slug'           => $this->slug,
            'progress_state' => $this->progress_state->value,
            'progress_label' => $this->progress_state->label(),
            'progress_order' => $this->progress_state->order(),
            'created_at'     => $this->created_at?->toISOString(),
            'updated_at'     => $this->updated_at?->toISOString(),

            'proposal' => $this->whenLoaded('proposal', fn () => [
                'id'     => $this->proposal->id,
                'uuid'   => $this->proposal->uuid,
                'title'  => $this->proposal->title,
                'status' => $this->proposal->status->value,
                // Public value matrix — only non-null entries the leader filled at proposal time
                'public_matrix' => array_filter([
                    'efficiency'          => $this->proposal->public_matrix_efficiency,
                    'user_experience'     => $this->proposal->public_matrix_user_experience,
                    'cost_effectiveness'  => $this->proposal->public_matrix_cost_effectiveness,
                    'social_appropriation'=> $this->proposal->public_matrix_social_appropriation,
                    'scalability'         => $this->proposal->public_matrix_scalability,
                ], fn ($v) => $v !== null),
            ]),

            'members' => $this->whenLoaded('activeMembers', fn () =>
                $this->activeMembers->map(fn ($m) => [
                    'id'           => $m->id,
                    'user_id'      => $m->user_id,
                    'full_name'    => $m->user->full_name,
                    'email'        => $m->user->institutional_email,
                    'avatar_url'   => $m->user->avatar_url,
                    'role'         => $m->role->value,
                    'joined_at'    => $m->joined_at?->toISOString(),
                ])
            ),

            'accepted_invitations' => $this->whenLoaded('proposal', function () {
                if (!$this->proposal->relationLoaded('invitations')) return [];
                return $this->proposal->invitations
                    ->where('status', 'accepted')
                    ->map(fn ($inv) => [
                        'email'        => $inv->invitee_email,
                        'talent_profile' => $inv->talentProfile?->name,
                    ])->values();
            }),

            'members_count'         => ($this->activeMembers_count ?? $this->activeMembers?->count() ?? 0)
                                        + ($this->relationLoaded('proposal') && $this->proposal?->relationLoaded('invitations')
                                            ? $this->proposal->invitations->where('status', 'accepted')->count()
                                            : 0),
            'logbook_entries_count' => $this->whenCounted('logbookEntries'),
        ];
    }
}
