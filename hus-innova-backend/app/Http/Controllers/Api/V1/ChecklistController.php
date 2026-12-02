<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ChecklistStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreChecklistRequest;
use App\Http\Resources\ChecklistResource;
use App\Models\Checklist;
use App\Models\Project;
use App\Models\User;
use App\Notifications\ChecklistResubmitted;
use App\Notifications\ChecklistReturnedForAdjustments;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ChecklistController extends Controller
{
    /**
     * List checklists for a project.
     */
    public function index(Project $project): AnonymousResourceCollection
    {
        $checklists = $project->checklists()
            ->with(['reviewer', 'items.criterion'])
            ->orderBy('created_at', 'desc')
            ->get();

        return ChecklistResource::collection($checklists);
    }

    /**
     * Show a single checklist.
     */
    public function show(Project $project, Checklist $checklist): ChecklistResource
    {
        Gate::authorize('view', $checklist);

        $checklist->load(['reviewer', 'items.criterion', 'adjustmentLogs.returnedBy']);

        return new ChecklistResource($checklist);
    }

    /**
     * Create a checklist (innovation professional reviews a project).
     */
    public function store(StoreChecklistRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('create', [Checklist::class, $project]);

        $checklist = DB::transaction(function () use ($request, $project) {
            $allCompliant = collect($request->input('items'))->every(fn ($item) => $item['is_compliant']);

            $checklist = Checklist::create([
                'project_id'      => $project->id,
                'reviewer_user_id' => auth()->id(),
                'overall_status'  => $allCompliant ? ChecklistStatus::Compliant : ChecklistStatus::NonCompliant,
                'reviewed_at'     => now(),
            ]);

            foreach ($request->input('items') as $item) {
                $checklist->items()->create([
                    'checklist_criterion_id' => $item['checklist_criterion_id'],
                    'is_compliant'           => $item['is_compliant'],
                    'observations'           => $item['observations'] ?? null,
                ]);
            }

            return $checklist;
        });

        $checklist->load(['reviewer', 'items.criterion']);

        return (new ChecklistResource($checklist))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Update checklist items.
     */
    public function update(StoreChecklistRequest $request, Project $project, Checklist $checklist): ChecklistResource
    {
        Gate::authorize('update', $checklist);

        DB::transaction(function () use ($request, $checklist) {
            $checklist->items()->delete();

            $allCompliant = collect($request->input('items'))->every(fn ($item) => $item['is_compliant']);

            foreach ($request->input('items') as $item) {
                $checklist->items()->create([
                    'checklist_criterion_id' => $item['checklist_criterion_id'],
                    'is_compliant'           => $item['is_compliant'],
                    'observations'           => $item['observations'] ?? null,
                ]);
            }

            $checklist->update([
                'overall_status' => $allCompliant ? ChecklistStatus::Compliant : ChecklistStatus::NonCompliant,
                'reviewed_at'    => now(),
            ]);
        });

        $checklist->load(['reviewer', 'items.criterion']);

        return new ChecklistResource($checklist);
    }

    /**
     * Return checklist for adjustments.
     */
    public function returnForAdjustments(Request $request, Project $project, Checklist $checklist): ChecklistResource
    {
        Gate::authorize('returnForAdjustments', $checklist);

        $request->validate([
            'reason' => 'required|string|min:10|max:2000',
        ]);

        DB::transaction(function () use ($request, $checklist) {
            $checklist->update(['overall_status' => ChecklistStatus::InAdjustments]);

            $checklist->adjustmentLogs()->create([
                'returned_by_user_id' => auth()->id(),
                'reason'              => $request->input('reason'),
                'returned_at'         => now(),
            ]);
        });

        $checklist->load(['reviewer', 'items.criterion', 'adjustmentLogs.returnedBy', 'project.proposal']);

        // Notify project leader
        $leader = $checklist->project->activeMembers()
            ->where('role', 'leader')
            ->with('user')
            ->first()?->user;

        if ($leader) {
            $leader->notify(new ChecklistReturnedForAdjustments($checklist, $request->input('reason')));
        }

        return new ChecklistResource($checklist);
    }

    /**
     * Mark resubmission on latest adjustment log.
     * Only the project leader (or admin) can resubmit once in_adjustments.
     */
    public function resubmit(Project $project, Checklist $checklist): JsonResponse|ChecklistResource
    {
        $user = request()->user();

        if ($checklist->overall_status !== ChecklistStatus::InAdjustments) {
            return response()->json([
                'message' => 'Solo se puede reenviar un checklist que esté En Ajustes.',
            ], 422);
        }

        $isLeader = $project->activeMembers()
            ->where('user_id', $user->id)
            ->where('role', 'leader')
            ->exists();

        if (!$user->isAdmin() && !$isLeader) {
            abort(403, 'Solo el líder del proyecto puede reenviar para verificación.');
        }

        $checklist->update(['overall_status' => ChecklistStatus::Pending]);

        $latestLog = $checklist->adjustmentLogs()->latest()->first();
        if ($latestLog) {
            $latestLog->update(['resubmitted_at' => now()]);
        }

        $checklist->load(['reviewer', 'items.criterion', 'adjustmentLogs.returnedBy', 'project.proposal']);

        // Notify the reviewer (innovation professional)
        $reviewer = $checklist->reviewer;
        if ($reviewer) {
            $reviewer->notify(new ChecklistResubmitted($checklist));
        }

        // Also notify any other innovation professional so the load can be balanced
        User::whereHas('roles', fn ($q) => $q->where('slug', 'innovation_professional'))
            ->where('id', '!=', $reviewer?->id)
            ->where('is_active', true)
            ->get()
            ->each(fn ($u) => $u->notify(new ChecklistResubmitted($checklist)));

        return new ChecklistResource($checklist);
    }
}
