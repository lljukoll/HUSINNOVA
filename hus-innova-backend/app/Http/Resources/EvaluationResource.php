<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EvaluationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'                   => $this->id,
            'status'               => $this->status->value,
            'status_label'         => match ($this->status->value) {
                'pending'     => 'Pendiente',
                'in_progress' => 'En Progreso',
                'completed'   => 'Completada',
                'blocked'     => 'Bloqueada (COI)',
                'delegated'   => 'Delegada',
                'expired'     => 'Vencida',
                default       => $this->status->value,
            },
            'conflict_of_interest' => $this->conflict_of_interest,
            'conflict_reason'      => $this->conflict_reason,
            'is_blocked'           => $this->is_blocked,
            'final_score'          => $this->final_score ? (float) $this->final_score : null,
            'sla_deadline'         => $this->sla_deadline?->toISOString(),
            'sla_breached'         => $this->sla_breached,
            'assigned_at'          => $this->assigned_at?->toISOString(),
            'completed_at'         => $this->completed_at?->toISOString(),
            'created_at'           => $this->created_at?->toISOString(),

            'project' => $this->whenLoaded('project', fn () => [
                'id'             => $this->project->id,
                'name'           => $this->project->name,
                'progress_label' => $this->project->progress_state?->label(),
                'proposal_title' => $this->project->proposal?->title,
                'proposal_matrix' => $this->project->proposal ? [
                    'public_matrix_efficiency'           => $this->project->proposal->public_matrix_efficiency,
                    'public_matrix_user_experience'      => $this->project->proposal->public_matrix_user_experience,
                    'public_matrix_cost_effectiveness'   => $this->project->proposal->public_matrix_cost_effectiveness,
                    'public_matrix_social_appropriation' => $this->project->proposal->public_matrix_social_appropriation,
                    'public_matrix_scalability'          => $this->project->proposal->public_matrix_scalability,
                ] : null,
            ]),

            'evaluator' => $this->whenLoaded('evaluator', fn () => [
                'id'    => $this->evaluator->id,
                'name'  => $this->evaluator->full_name,
                'email' => $this->evaluator->institutional_email,
            ]),

            'delegated_to' => $this->whenLoaded('delegatedTo', fn () => $this->delegatedTo ? [
                'id'    => $this->delegatedTo->id,
                'name'  => $this->delegatedTo->full_name,
                'email' => $this->delegatedTo->institutional_email,
            ] : null),

            'scores' => $this->whenLoaded('scores', fn () =>
                $this->scores->map(fn ($s) => [
                    'rubric_criterion_id'   => $s->rubric_criterion_id,
                    'criterion_name'        => $s->rubricCriterion?->name,
                    'criterion_description' => $s->rubricCriterion?->description,
                    'proposal_field'        => $s->rubricCriterion?->proposal_field,
                    'weight_percent'        => $s->rubricCriterion ? (float) $s->rubricCriterion->weight_percent : 20,
                    'score'                 => $s->score,
                    'comments'              => $s->comments,
                ])
            ),
        ];
    }
}
