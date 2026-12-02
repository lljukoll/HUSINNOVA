<?php

namespace App\Notifications;

use App\Models\Project;
use Illuminate\Notifications\Notification;

class AllEvaluationsCompletedForProfessional extends Notification
{
    public function __construct(private Project $project, private int $evaluationsCount) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $title = $this->project->proposal?->title ?? $this->project->name ?? 'un proyecto';

        return [
            'type'       => 'all_evaluations_completed',
            'title'      => 'Todas las evaluaciones completadas',
            'message'    => "Se completaron las {$this->evaluationsCount} evaluaciones del proyecto \"{$title}\". " .
                            "Ya puedes revisar el ranking y emitir el certificado a los ganadores.",
            'project_id' => $this->project->id,
            'url'        => "/evaluations/ranking",
        ];
    }
}
