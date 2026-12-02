<?php

namespace App\Notifications;

use App\Models\LogbookEntry;
use Illuminate\Notifications\Notification;

class ProjectAdvanceAdded extends Notification
{
    public function __construct(private LogbookEntry $entry) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'       => 'project_advance_added',
            'title'      => 'Nuevo avance en proyecto',
            'message'    => "{$this->entry->author->full_name} registró un avance en \"{$this->entry->project->name}\".",
            'project_id' => $this->entry->project_id,
            'url'        => "/projects/{$this->entry->project_id}",
        ];
    }
}
