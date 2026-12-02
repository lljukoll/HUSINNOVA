<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ProposalInvitation;
use App\Models\User;
use App\Notifications\InvitationResponded;
use App\Notifications\InvitationRespondedProfessional;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProposalInvitationController extends Controller
{
    /**
     * Show invitation details (public — no auth required).
     */
    public function show(string $token): JsonResponse
    {
        $invitation = ProposalInvitation::with([
            'proposal.leader',
            'proposal.hospitalProcess',
            'proposal.valueDimensions',
            'talentProfile',
        ])->where('token', $token)->firstOrFail();

        return response()->json([
            'token'         => $invitation->token,
            'status'        => $invitation->status,
            'invitee_email' => $invitation->invitee_email,
            'talent_profile' => $invitation->talentProfile ? [
                'id'   => $invitation->talentProfile->id,
                'name' => $invitation->talentProfile->name,
            ] : null,
            'proposal' => [
                'id'               => $invitation->proposal->id,
                'title'            => $invitation->proposal->title,
                'description'      => $invitation->proposal->description,
                'proposed_solution' => $invitation->proposal->proposed_solution,
                'expected_benefit' => $invitation->proposal->expected_benefit,
                'status'           => $invitation->proposal->status->value,
                'status_label'     => $invitation->proposal->status->label(),
                'hospital_process' => $invitation->proposal->hospitalProcess
                    ? ['name' => $invitation->proposal->hospitalProcess->name]
                    : null,
                'leader' => [
                    'full_name' => $invitation->proposal->leader->full_name,
                    'email'     => $invitation->proposal->leader->institutional_email,
                ],
                'value_dimensions' => $invitation->proposal->valueDimensions
                    ->map(fn ($d) => ['name' => $d->name]),
            ],
        ]);
    }

    /**
     * Respond to invitation: accept or reject.
     */
    public function respond(Request $request, string $token): JsonResponse
    {
        $request->validate([
            'response' => 'required|in:accepted,rejected',
        ]);

        $invitation = ProposalInvitation::with(['proposal.leader', 'talentProfile'])->where('token', $token)->firstOrFail();

        if ($invitation->status !== 'pending') {
            return response()->json(['message' => 'Esta invitación ya fue respondida.'], 422);
        }

        $invitation->update([
            'status'       => $request->input('response'),
            'responded_at' => now(),
        ]);

        // Notify proposal leader
        $leader = $invitation->proposal->leader;
        if ($leader) {
            $leader->notify(new InvitationResponded($invitation));
        }

        // Notify all admins and innovation professionals
        User::whereHas('roles', fn ($q) => $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->each(fn ($u) => $u->notify(new InvitationRespondedProfessional($invitation)));

        $message = $request->input('response') === 'accepted'
            ? 'Has aceptado la invitación. Te contactaremos cuando el proyecto inicie.'
            : 'Has rechazado la invitación.';

        return response()->json(['message' => $message]);
    }
}
