<?php

namespace App\Notifications;

use App\Models\Evaluation;
use Illuminate\Notifications\Notification;

class EvaluationSlaBreached extends Notification
{
    public function __construct(private Evaluation $evaluation) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $project = $this->evaluation->project;
        $title   = $project?->proposal?->title ?? $project?->name ?? 'un proyecto';

        return [
            'type'          => 'evaluation_sla_breached',
            'title'         => 'Plazo de evaluación vencido',
            'message'       => "El plazo para evaluar el proyecto \"{$title}\" ha vencido. Por favor completa la evaluación a la brevedad.",
            'evaluation_id' => $this->evaluation->id,
            'url'           => "/evaluations/{$this->evaluation->id}",
        ];
    }
}
