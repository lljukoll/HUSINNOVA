<?php

namespace App\Notifications;

use App\Models\Checklist;
use Illuminate\Notifications\Notification;

class ChecklistReturnedForAdjustments extends Notification
{
    public function __construct(private Checklist $checklist, private string $reason) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $project = $this->checklist->project;
        $title   = $project?->proposal?->title ?? $project?->name ?? 'tu proyecto';

        $failed = $this->checklist->items
            ->filter(fn ($item) => $item->is_compliant === false)
            ->map(fn ($item) => $item->criterion?->name)
            ->filter()
            ->values()
            ->all();

        return [
            'type'          => 'checklist_returned',
            'title'         => 'Checklist devuelto a ajustes',
            'message'       => "El profesional de innovación devolvió a ajustes el checklist de \"{$title}\". Revisa las observaciones y realiza los ajustes indicados.",
            'reason'        => $this->reason,
            'failed_criteria' => $failed,
            'project_id'    => $project?->id,
            'checklist_id'  => $this->checklist->id,
            'url'           => "/projects/{$project?->id}/checklist",
        ];
    }
}
