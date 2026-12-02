<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\MemberRole;
use App\Enums\ProjectProgressState;
use App\Enums\ProposalStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Models\Proposal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class ProjectController extends Controller
{
    /**
     * List projects the user belongs to (or all for admin).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $query = Project::with(['proposal.invitations', 'activeMembers.user'])
            ->withCount(['activeMembers', 'logbookEntries']);

        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            $query->whereHas('activeMembers', fn ($q) => $q->where('user_id', $user->id));
        }

        if ($request->has('progress_state')) {
            $query->where('progress_state', $request->input('progress_state'));
        }

        $projects = $query->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 15));

        return ProjectResource::collection($projects);
    }

    /**
     * Create a project from an accepted proposal.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'proposal_id' => 'required|exists:proposals,id',
        ]);

        $proposal = Proposal::findOrFail($request->input('proposal_id'));

        if ($proposal->status !== ProposalStatus::Accepted) {
            return response()->json(['message' => 'Solo se pueden crear proyectos de propuestas aceptadas.'], 422);
        }

        if ($proposal->project) {
            return response()->json(['message' => 'Esta propuesta ya tiene un proyecto asociado.'], 422);
        }

        $project = DB::transaction(function () use ($proposal, $request) {
            $project = Project::create([
                'proposal_id'    => $proposal->id,
                'name'           => $proposal->title,
                'slug'           => Str::slug($proposal->title) . '-' . Str::random(5),
                'progress_state' => ProjectProgressState::Idea,
            ]);

            // Add proposal leader as project leader
            $project->members()->create([
                'user_id'   => $proposal->leader_user_id,
                'role'      => MemberRole::Leader,
                'joined_at' => now(),
                'is_active' => true,
            ]);

            // Transition proposal to in_progress
            $proposal->update(['status' => ProposalStatus::InProgress]);

            return $project;
        });

        $project->load(['proposal', 'activeMembers.user']);

        return (new ProjectResource($project))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Show a single project.
     */
    public function show(Project $project): ProjectResource
    {
        Gate::authorize('view', $project);

        $project->load(['proposal.invitations.talentProfile', 'activeMembers.user'])
            ->loadCount(['activeMembers', 'logbookEntries']);

        return new ProjectResource($project);
    }

    /**
     * Update project progress state.
     */
    public function updateProgress(Request $request, Project $project): ProjectResource
    {
        Gate::authorize('manage', $project);

        $request->validate([
            'progress_state' => 'required|string',
        ]);

        $newState = ProjectProgressState::from($request->input('progress_state'));
        $expected = $project->progress_state->next();

        if ($expected === null || $newState !== $expected) {
            abort(422, 'Solo se puede avanzar al siguiente estado.');
        }

        DB::transaction(function () use ($project, $newState) {
            $project->update(['progress_state' => $newState]);

            // Sync proposal status
            if ($project->proposal) {
                $project->proposal->update(['status' => $newState->proposalStatus()]);
            }
        });

        $project->load(['proposal', 'activeMembers.user']);

        return new ProjectResource($project);
    }

    /**
     * Add a member to the project.
     */
    public function addMember(Request $request, Project $project): JsonResponse
    {
        Gate::authorize('manage', $project);

        $request->validate([
            'user_id' => 'required|exists:users,id',
            'role'    => 'nullable|string',
        ]);

        $exists = $project->members()
            ->where('user_id', $request->input('user_id'))
            ->where('is_active', true)
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'El usuario ya es miembro del proyecto.'], 422);
        }

        $project->members()->create([
            'user_id'   => $request->input('user_id'),
            'role'      => MemberRole::from($request->input('role', 'co_creator')),
            'joined_at' => now(),
            'is_active' => true,
        ]);

        return response()->json(['message' => 'Miembro agregado exitosamente.']);
    }

    /**
     * Remove a member from the project.
     */
    public function removeMember(Request $request, Project $project, int $userId): JsonResponse
    {
        Gate::authorize('manage', $project);

        $member = $project->members()
            ->where('user_id', $userId)
            ->where('is_active', true)
            ->first();

        if (!$member) {
            return response()->json(['message' => 'Miembro no encontrado.'], 404);
        }

        if ($member->role === MemberRole::Leader) {
            return response()->json(['message' => 'No se puede remover al lider del proyecto.'], 422);
        }

        $member->update(['is_active' => false, 'left_at' => now()]);

        return response()->json(['message' => 'Miembro removido exitosamente.']);
    }
}
