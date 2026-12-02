<?php

namespace App\Notifications;

use App\Models\Checklist;
use Illuminate\Notifications\Notification;

class ChecklistResubmitted extends Notification
{
    public function __construct(private Checklist $checklist) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $project = $this->checklist->project;
        $title   = $project?->proposal?->title ?? $project?->name ?? 'un proyecto';

        return [
            'type'         => 'checklist_resubmitted',
            'title'        => 'Proyecto reenviado para verificación',
            'message'      => "El líder del proyecto \"{$title}\" realizó los ajustes solicitados y reenvió el checklist para una nueva revisión.",
            'project_id'   => $project?->id,
            'checklist_id' => $this->checklist->id,
            'url'          => "/projects/{$project?->id}/checklist",
        ];
    }
}
