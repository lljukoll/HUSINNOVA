<?php

namespace App\Http\Resources;

use App\Services\ProposalStateMachine;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProposalResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                             => $this->id,
            'uuid'                           => $this->uuid,
            'title'                          => $this->title,
            'description'                    => $this->description,
            'institutional_email'            => $this->institutional_email,
            'proposed_solution'              => $this->proposed_solution,
            'expected_benefit'               => $this->expected_benefit,
            'innovation_approach_type'       => $this->innovation_approach_type?->value,
            'innovation_approach_explanation' => $this->innovation_approach_explanation,
            'execution_timeline'             => $this->execution_timeline?->format('Y-m-d'),
            'public_matrix_efficiency'           => $this->public_matrix_efficiency,
            'public_matrix_user_experience'      => $this->public_matrix_user_experience,
            'public_matrix_cost_effectiveness'   => $this->public_matrix_cost_effectiveness,
            'public_matrix_social_appropriation' => $this->public_matrix_social_appropriation,
            'public_matrix_scalability'          => $this->public_matrix_scalability,

            'status'       => $this->status->value,
            'status_label' => $this->status->label(),
            'allowed_transitions' => ProposalStateMachine::allowedTransitions($this->resource),

            'minimum_requirements_met' => $this->minimum_requirements_met,
            'submitted_at'             => $this->submitted_at?->toISOString(),
            'accepted_at'              => $this->accepted_at?->toISOString(),
            'rejected_at'              => $this->rejected_at?->toISOString(),
            'rejection_reason'         => $this->rejection_reason,
            'rejection_checklist'      => $this->rejection_checklist,
            'created_at'               => $this->created_at?->toISOString(),
            'updated_at'               => $this->updated_at?->toISOString(),

            // Relations (only when loaded)
            'leader'             => $this->whenLoaded('leader', fn () => [
                'id'        => $this->leader->id,
                'full_name' => $this->leader->full_name,
                'email'     => $this->leader->institutional_email,
            ]),
            'hospital_process'   => $this->whenLoaded('hospitalProcess', fn () => [
                'id'   => $this->hospitalProcess->id,
                'name' => $this->hospitalProcess->name,
            ]),
            'value_dimensions'   => $this->whenLoaded('valueDimensions', fn () =>
                $this->valueDimensions->map(fn ($d) => ['id' => $d->id, 'name' => $d->name])
            ),
            'innovation_types'   => $this->whenLoaded('innovationTypes', fn () =>
                $this->innovationTypes->map(fn ($t) => ['id' => $t->id, 'name' => $t->name])
            ),
            'expected_impacts'   => $this->whenLoaded('expectedImpacts', fn () =>
                $this->expectedImpacts->map(fn ($i) => ['id' => $i->id, 'name' => $i->name])
            ),
            'obstacles'          => $this->whenLoaded('obstacles', fn () =>
                $this->obstacles->map(fn ($o) => [
                    'id'            => $o->id,
                    'name'          => $o->name,
                    'justification' => $o->pivot->justification,
                ])
            ),
            'required_resources' => $this->whenLoaded('requiredResources', fn () =>
                $this->requiredResources->map(fn ($r) => ['id' => $r->id, 'name' => $r->name])
            ),
            'talent_profiles'    => $this->whenLoaded('talentProfiles', fn () =>
                $this->talentProfiles->map(fn ($p) => ['id' => $p->id, 'name' => $p->name])
            ),
        ];
    }
}
