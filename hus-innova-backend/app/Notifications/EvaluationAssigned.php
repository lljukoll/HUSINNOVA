<?php

namespace App\Notifications;

use App\Models\Evaluation;
use Illuminate\Notifications\Notification;

class EvaluationAssigned extends Notification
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
            'type'          => 'evaluation_assigned',
            'title'         => 'Nueva evaluación asignada',
            'message'       => "Se te ha asignado evaluar el proyecto \"{$title}\". Tienes 5 días hábiles para completarla.",
            'evaluation_id' => $this->evaluation->id,
            'url'           => "/evaluations/{$this->evaluation->id}",
        ];
    }
}
