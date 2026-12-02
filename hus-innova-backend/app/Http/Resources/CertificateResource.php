<?php

namespace App\Http\Resources;

use App\Models\EvaluationRanking;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CertificateResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $memberRole = 'Participante';
        if ($this->resource->relationLoaded('project') && $this->project?->relationLoaded('activeMembers')) {
            $member = $this->project->activeMembers->firstWhere('user_id', $this->user_id);
            $memberRole = $member?->role?->label() ?? 'Participante';
        }

        $year = $this->issued_at?->year ?? now()->year;
        // Best ranking (lowest position, most recent year)
        $ranking = EvaluationRanking::where('project_id', $this->project_id)
            ->orderBy('rank_position')
            ->orderByDesc('year')
            ->first();
        $rankPosition = $ranking?->rank_position;
        $rankYear     = $ranking?->year ?? $year;

        return [
            'id'                             => $this->id,
            'project_id'                     => $this->project_id,
            'user_id'                        => $this->user_id,
            'signed_by_director'             => $this->signed_by_director,
            'signed_by_research_subdirector' => $this->signed_by_research_subdirector,
            'issued_at'                      => $this->issued_at?->toISOString(),
            'sent_at'                        => $this->sent_at?->toISOString(),
            'created_at'                     => $this->created_at?->toISOString(),

            'project' => $this->whenLoaded('project', fn () => [
                'id'             => $this->project->id,
                'name'           => $this->project->name,
                'proposal_title' => $this->project->proposal?->title,
                'final_score'    => $this->project->evaluation
                    ? (float) $this->project->evaluation->final_score
                    : null,
                'year'           => $rankYear,
                'rank_position'  => $rankPosition,
                'team_members'   => $this->whenLoaded('project', function () {
                    if (!$this->project->relationLoaded('activeMembers')) return [];
                    return $this->project->activeMembers->map(fn ($m) => [
                        'id'         => $m->user_id,
                        'name'       => $m->user?->full_name ?? '—',
                        'position'   => $m->user?->position,
                        'role_label' => $m->role?->label() ?? 'Participante',
                    ])->values();
                }),
            ]),

            'user' => $this->whenLoaded('user', fn () => [
                'id'         => $this->user->id,
                'name'       => $this->user->full_name,
                'email'      => $this->user->institutional_email,
                'position'   => $this->user->position,
                'role_label' => $memberRole,
            ]),
        ];
    }
}
