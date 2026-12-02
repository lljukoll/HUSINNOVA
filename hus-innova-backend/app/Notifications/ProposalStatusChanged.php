<?php

namespace App\Notifications;

use App\Models\Proposal;
use Illuminate\Notifications\Notification;

class ProposalStatusChanged extends Notification
{
    public function __construct(private Proposal $proposal, private string $newStatus) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $accepted = $this->newStatus === 'accepted';
        return [
            'type'        => 'proposal_status_changed',
            'title'       => $accepted ? '¡Propuesta aceptada!' : 'Propuesta rechazada',
            'message'     => $accepted
                ? "Tu propuesta \"{$this->proposal->title}\" fue aceptada. ¡El proyecto ha iniciado!"
                : "Tu propuesta \"{$this->proposal->title}\" fue rechazada. Revisa el motivo en el detalle.",
            'proposal_id' => $this->proposal->id,
            'url'         => "/proposals/{$this->proposal->id}",
        ];
    }
}
