<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ProposalStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProposalRequest;
use App\Http\Requests\UpdateProposalRequest;
use App\Http\Resources\ProposalResource;
use App\Mail\ProposalInvitationMail;
use App\Models\Proposal;
use App\Models\ProposalInvitation;
use App\Models\User;
use App\Notifications\ProposalStatusChanged;
use App\Notifications\ProposalSubmitted;
use App\Services\ProposalStateMachine;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class ProposalController extends Controller
{
    private array $eagerLoads = [
        'leader',
        'hospitalProcess',
        'valueDimensions',
        'innovationTypes',
        'expectedImpacts',
        'obstacles',
        'requiredResources',
        'talentProfiles',
    ];

    /**
     * List proposals (own proposals for general users, all for admin/professional).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $query = Proposal::with($this->eagerLoads);

        // Non-admin users only see their own proposals
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            $query->where('leader_user_id', $user->id);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        // Search by title
        if ($request->has('search')) {
            $query->where('title', 'like', '%' . $request->input('search') . '%');
        }

        $proposals = $query->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 15));

        return ProposalResource::collection($proposals);
    }

    /**
     * Store a new proposal (always starts as draft).
     */
    public function store(StoreProposalRequest $request): JsonResponse
    {
        $proposal = DB::transaction(function () use ($request) {
            $proposal = Proposal::create([
                ...$request->safe()->except([
                    'value_dimension_ids',
                    'innovation_type_ids',
                    'expected_impact_ids',
                    'obstacle_ids',
                    'required_resource_ids',
                    'talent_profile_ids',
                    'talent_profile_invitations',
                ]),
                'leader_user_id' => $request->user()->id,
                'status' => ProposalStatus::Draft,
            ]);

            $this->syncPivots($proposal, $request);
            $this->syncInvitations($proposal, $request);

            return $proposal;
        });

        $proposal->load($this->eagerLoads);

        return (new ProposalResource($proposal))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Show a single proposal.
     */
    public function show(Proposal $proposal): ProposalResource
    {
        Gate::authorize('view', $proposal);

        $proposal->load($this->eagerLoads);

        return new ProposalResource($proposal);
    }

    /**
     * Update a draft proposal.
     */
    public function update(UpdateProposalRequest $request, Proposal $proposal): ProposalResource
    {
        Gate::authorize('update', $proposal);

        DB::transaction(function () use ($request, $proposal) {
            $proposal->update(
                $request->safe()->except([
                    'value_dimension_ids',
                    'innovation_type_ids',
                    'expected_impact_ids',
                    'obstacle_ids',
                    'required_resource_ids',
                    'talent_profile_ids',
                ])
            );

            $this->syncPivots($proposal, $request);
        });

        $proposal->load($this->eagerLoads);

        return new ProposalResource($proposal);
    }

    /**
     * Delete a draft proposal.
     */
    public function destroy(Proposal $proposal): JsonResponse
    {
        Gate::authorize('delete', $proposal);

        $proposal->delete();

        return response()->json(['message' => 'Propuesta eliminada exitosamente.']);
    }

    /**
     * Submit a draft proposal for review.
     */
    public function submit(Proposal $proposal): ProposalResource
    {
        Gate::authorize('submit', $proposal);

        // Require at least 1 pending invitation
        $pendingInvites = $proposal->invitations()->where('status', 'pending')->count();
        if ($pendingInvites < 1) {
            abort(422, 'Debes invitar al menos un colaborador antes de enviar la propuesta.');
        }

        ProposalStateMachine::transitionTo($proposal, ProposalStatus::Submitted);

        // Send invitation emails
        $this->sendInvitationEmails($proposal);

        // Notify admins and professionals
        User::whereHas('roles', fn ($q) => $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->each(fn ($u) => $u->notify(new ProposalSubmitted($proposal)));

        $proposal->load($this->eagerLoads);

        return new ProposalResource($proposal);
    }

    /**
     * Reject a proposal with checklist criteria (admin/professional only).
     */
    public function rejectWithChecklist(Request $request, Proposal $proposal): ProposalResource|\Illuminate\Http\JsonResponse
    {
        Gate::authorize('review', $proposal);

        $request->validate([
            'rejection_reason'    => 'required|string|min:10|max:2000',
            'rejection_checklist' => 'required|array|min:1',
            'rejection_checklist.*.criterion_id'   => 'required|integer',
            'rejection_checklist.*.criterion_name' => 'required|string',
            'rejection_checklist.*.is_compliant'   => 'required|boolean',
            'rejection_checklist.*.observations'   => 'nullable|string',
        ]);

        $proposal->rejection_reason    = $request->input('rejection_reason');
        $proposal->rejection_checklist = $request->input('rejection_checklist');
        $proposal->save();

        ProposalStateMachine::transitionTo($proposal, ProposalStatus::Rejected);

        // Notify proposal leader
        if ($proposal->leader) {
            $proposal->leader->notify(new ProposalStatusChanged($proposal, 'rejected'));
        }

        $proposal->load($this->eagerLoads);

        return new ProposalResource($proposal);
    }

    /**
     * Transition a proposal to a new status (admin/professional only).
     */
    public function transition(Request $request, Proposal $proposal): ProposalResource|\Illuminate\Http\JsonResponse
    {
        Gate::authorize('review', $proposal);

        $request->validate([
            'status' => 'required|string',
        ]);

        $newStatus = ProposalStatus::from($request->input('status'));

        // Require at least 1 accepted invitation before accepting a proposal
        if ($newStatus === ProposalStatus::Accepted) {
            $acceptedCount = $proposal->invitations()->where('status', 'accepted')->count();
            if ($acceptedCount < 1) {
                return response()->json([
                    'message' => 'No se puede aceptar la propuesta. Se requiere que al menos un colaborador haya aceptado la invitación para conformar el equipo mínimo.',
                ], 422);
            }
        }

        ProposalStateMachine::transitionTo($proposal, $newStatus);

        // Notify leader on accepted
        if ($newStatus === ProposalStatus::Accepted && $proposal->leader) {
            $proposal->leader->notify(new ProposalStatusChanged($proposal, 'accepted'));
        }

        $proposal->load($this->eagerLoads);

        return new ProposalResource($proposal);
    }

    private function syncInvitations(Proposal $proposal, Request $request): void
    {
        $invitations = $request->input('talent_profile_invitations', []);
        if (empty($invitations)) return;

        // Remove existing pending invitations and recreate
        $proposal->invitations()->where('status', 'pending')->delete();

        foreach ($invitations as $inv) {
            $email = trim($inv['email'] ?? '');
            if (empty($email)) continue;

            $proposal->invitations()->create([
                'talent_profile_id' => $inv['talent_profile_id'] ?? null,
                'invitee_email'     => $email,
                'token'             => Str::random(48),
                'status'            => 'pending',
            ]);
        }
    }

    private function sendInvitationEmails(Proposal $proposal): void
    {
        $frontendUrl = config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173'));
        $invitations = $proposal->invitations()
            ->with(['talentProfile', 'proposal.leader'])
            ->where('status', 'pending')
            ->get();

        foreach ($invitations as $invitation) {
            try {
                Mail::to($invitation->invitee_email)
                    ->send(new ProposalInvitationMail($invitation, $frontendUrl));
            } catch (\Exception $e) {
                // Log but don't fail the submission
                logger()->error('Failed to send invitation email: ' . $e->getMessage());
            }
        }
    }

    /**
     * Sync all pivot relationships.
     */
    private function syncPivots(Proposal $proposal, Request $request): void
    {
        if ($request->has('value_dimension_ids')) {
            $proposal->valueDimensions()->sync($request->input('value_dimension_ids'));
        }

        if ($request->has('innovation_type_ids')) {
            $proposal->innovationTypes()->sync($request->input('innovation_type_ids'));
        }

        if ($request->has('expected_impact_ids')) {
            $proposal->expectedImpacts()->sync($request->input('expected_impact_ids'));
        }

        if ($request->has('obstacle_ids')) {
            $obstacleData = collect($request->input('obstacle_ids'))->mapWithKeys(fn ($item) => [
                $item['id'] => ['justification' => $item['justification'] ?? null],
            ])->toArray();
            $proposal->obstacles()->sync($obstacleData);
        }

        if ($request->has('required_resource_ids')) {
            $proposal->requiredResources()->sync($request->input('required_resource_ids'));
        }

        if ($request->has('talent_profile_ids')) {
            $proposal->talentProfiles()->sync($request->input('talent_profile_ids'));
        }
    }
}
