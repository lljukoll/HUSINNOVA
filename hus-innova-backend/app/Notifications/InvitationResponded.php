<?php

namespace App\Notifications;

use App\Models\ProposalInvitation;
use Illuminate\Notifications\Notification;

class InvitationResponded extends Notification
{
    public function __construct(private ProposalInvitation $invitation) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $accepted = $this->invitation->status === 'accepted';
        return [
            'type'        => 'invitation_responded',
            'title'       => $accepted ? 'Invitación aceptada' : 'Invitación rechazada',
            'message'     => $accepted
                ? "{$this->invitation->invitee_email} aceptó unirse a tu propuesta \"{$this->invitation->proposal->title}\"."
                : "{$this->invitation->invitee_email} rechazó la invitación a tu propuesta \"{$this->invitation->proposal->title}\".",
            'proposal_id' => $this->invitation->proposal_id,
            'url'         => "/proposals/{$this->invitation->proposal_id}",
        ];
    }
}
