<?php

namespace App\Mail;

use App\Models\ProposalInvitation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ProposalInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly ProposalInvitation $invitation,
        public readonly string $frontendUrl,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Invitación a propuesta de innovación – HUS INNOVA',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.proposal-invitation',
            with: [
                'proposalTitle'  => $this->invitation->proposal->title,
                'leaderName'     => $this->invitation->proposal->leader->full_name,
                'profileName'    => $this->invitation->talentProfile?->name ?? 'Colaborador',
                'responseUrl'    => $this->frontendUrl . '/invitations/' . $this->invitation->token,
            ],
        );
    }
}
