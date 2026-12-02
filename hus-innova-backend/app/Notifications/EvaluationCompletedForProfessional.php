<?php

namespace App\Notifications;

use App\Models\Evaluation;
use Illuminate\Notifications\Notification;

class EvaluationCompletedForProfessional extends Notification
{
    public function __construct(private Evaluation $evaluation) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $project    = $this->evaluation->project;
        $title      = $project?->proposal?->title ?? $project?->name ?? 'un proyecto';
        $actor      = $this->evaluation->delegated_to_user_id
            ? $this->evaluation->delegatedTo
            : $this->evaluation->evaluator;
        $actorName  = $actor?->full_name ?? 'Un evaluador';
        $finalScore = $this->evaluation->final_score;

        return [
            'type'          => 'evaluation_completed',
            'title'         => 'Evaluación completada',
            'message'       => "{$actorName} completó la evaluación del proyecto \"{$title}\"" .
                               ($finalScore !== null ? " con un puntaje final de {$finalScore}." : '.'),
            'evaluation_id' => $this->evaluation->id,
            'project_id'    => $project?->id,
            'url'           => "/evaluations/{$this->evaluation->id}",
        ];
    }
}
