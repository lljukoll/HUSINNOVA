<?php

namespace App\Notifications;

use App\Models\ProposalInvitation;
use Illuminate\Notifications\Notification;

class InvitationRespondedProfessional extends Notification
{
    public function __construct(private ProposalInvitation $invitation) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $accepted = $this->invitation->status === 'accepted';
        $profile  = $this->invitation->talentProfile?->name ?? 'colaborador';
        return [
            'type'        => 'invitation_responded_professional',
            'title'       => $accepted ? 'Colaborador se unió a propuesta' : 'Colaborador rechazó invitación',
            'message'     => $accepted
                ? "{$this->invitation->invitee_email} ({$profile}) aceptó unirse a \"{$this->invitation->proposal->title}\"."
                : "{$this->invitation->invitee_email} ({$profile}) rechazó la invitación a \"{$this->invitation->proposal->title}\".",
            'proposal_id' => $this->invitation->proposal_id,
            'url'         => "/proposals/{$this->invitation->proposal_id}",
        ];
    }
}
