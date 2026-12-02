<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLogbookEntryRequest;
use App\Http\Resources\LogbookEntryResource;
use App\Models\Project;
use App\Models\User;
use App\Notifications\ProjectAdvanceAdded;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class LogbookEntryController extends Controller
{
    private array $eagerLoads = ['author', 'activityType', 'stakeholderGroups', 'files'];

    /**
     * List logbook entries for a project (timeline).
     */
    public function index(Request $request, Project $project): AnonymousResourceCollection
    {
        Gate::authorize('view', $project);

        $entries = $project->logbookEntries()
            ->with($this->eagerLoads)
            ->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 20));

        return LogbookEntryResource::collection($entries);
    }

    /**
     * Create a new logbook entry.
     */
    public function store(StoreLogbookEntryRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('addLogbookEntry', $project);

        $entry = DB::transaction(function () use ($request, $project) {
            $entry = $project->logbookEntries()->create([
                ...$request->safe()->except(['stakeholder_groups', 'files']),
                'author_user_id' => $request->user()->id,
            ]);

            // Sync stakeholder groups
            if ($request->has('stakeholder_groups')) {
                $sgData = collect($request->input('stakeholder_groups'))->mapWithKeys(fn ($sg) => [
                    $sg['id'] => ['description' => $sg['description'] ?? null],
                ])->toArray();
                $entry->stakeholderGroups()->sync($sgData);
            }

            // Handle file uploads
            if ($request->hasFile('files')) {
                foreach ($request->file('files') as $file) {
                    $path = $file->store("logbook/{$project->id}", 'public');
                    $entry->files()->create([
                        'file_path'     => $path,
                        'original_name' => $file->getClientOriginalName(),
                        'mime_type'     => $file->getMimeType(),
                        'size_bytes'    => $file->getSize(),
                        'disk'          => 'public',
                        'created_at'    => now(),
                    ]);
                }
            }

            return $entry;
        });

        $entry->load([...$this->eagerLoads, 'project']);

        // Notify admins and professionals
        User::whereHas('roles', fn ($q) => $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->each(fn ($u) => $u->notify(new ProjectAdvanceAdded($entry)));

        return (new LogbookEntryResource($entry))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Show a single logbook entry.
     */
    public function show(Project $project, int $entryId): LogbookEntryResource
    {
        Gate::authorize('view', $project);

        $entry = $project->logbookEntries()
            ->with($this->eagerLoads)
            ->findOrFail($entryId);

        return new LogbookEntryResource($entry);
    }

    /**
     * Delete a logbook entry (author or leader only).
     */
    public function destroy(Request $request, Project $project, int $entryId): JsonResponse
    {
        $entry = $project->logbookEntries()->findOrFail($entryId);

        $user = $request->user();
        if ($entry->author_user_id !== $user->id && !$user->isLeaderOf($project) && !$user->isAdmin()) {
            abort(403, 'No autorizado para eliminar esta entrada.');
        }

        // Delete files from storage
        foreach ($entry->files as $file) {
            Storage::disk($file->disk)->delete($file->file_path);
        }

        $entry->delete();

        return response()->json(['message' => 'Entrada eliminada exitosamente.']);
    }
}
