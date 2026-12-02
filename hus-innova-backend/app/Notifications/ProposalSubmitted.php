<?php

namespace App\Notifications;

use App\Models\Proposal;
use Illuminate\Notifications\Notification;

class ProposalSubmitted extends Notification
{
    public function __construct(private Proposal $proposal) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type'        => 'proposal_submitted',
            'title'       => 'Nueva propuesta enviada',
            'message'     => "\"{$this->proposal->title}\" fue enviada por {$this->proposal->leader->full_name} y requiere revisión.",
            'proposal_id' => $this->proposal->id,
            'url'         => "/proposals/{$this->proposal->id}",
        ];
    }
}
