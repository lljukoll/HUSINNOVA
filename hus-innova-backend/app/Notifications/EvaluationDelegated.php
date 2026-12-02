<?php

namespace App\Notifications;

use App\Models\Evaluation;
use Illuminate\Notifications\Notification;

class EvaluationDelegated extends Notification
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
            'type'          => 'evaluation_delegated',
            'title'         => 'Evaluación delegada',
            'message'       => "Se te ha delegado la evaluación del proyecto \"{$title}\" por conflicto de interés del evaluador original.",
            'evaluation_id' => $this->evaluation->id,
            'url'           => "/evaluations/{$this->evaluation->id}",
        ];
    }
}
