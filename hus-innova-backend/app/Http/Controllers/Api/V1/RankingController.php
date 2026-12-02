<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\EvaluationStatus;
use App\Http\Controllers\Controller;
use App\Models\Evaluation;
use App\Models\EvaluationRanking;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RankingController extends Controller
{
    private const REQUIRED_EVALUATORS = 5;

    /**
     * List rankings for a given year.
     */
    public function index(Request $request): JsonResponse
    {
        $year = $request->input('year', now()->year);

        $rankings = EvaluationRanking::with(['project.proposal'])
            ->where('year', $year)
            ->orderBy('rank_position')
            ->get()
            ->map(fn ($r) => [
                'rank_position' => $r->rank_position,
                'average_score' => (float) $r->average_score,
                'project' => [
                    'id'   => $r->project->id,
                    'name' => $r->project->name,
                    'proposal_title' => $r->project->proposal?->title,
                ],
            ]);

        return response()->json([
            'year'     => (int) $year,
            'rankings' => $rankings,
        ]);
    }

    /**
     * Calculate (or recalculate) the ranking for a year (admin/professional only).
     */
    public function calculate(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'No autorizado.');
        }

        $year = $request->input('year', now()->year);

        // Get all completed evaluations for projects created in the given year
        $completed = Evaluation::with('project')
            ->where('status', EvaluationStatus::Completed)
            ->whereHas('project', fn ($q) => $q->whereYear('created_at', $year))
            ->get();

        if ($completed->isEmpty()) {
            return response()->json(['message' => 'No hay evaluaciones completadas para calcular el ranking.'], 422);
        }

        // Only include projects that have all 5 evaluators completed.
        // Average of the 5 final_score values determines the position.
        $projectScores = $completed
            ->groupBy('project_id')
            ->filter(fn ($evals) => $evals->count() >= self::REQUIRED_EVALUATORS)
            ->map(fn ($evals) => $evals->avg('final_score'))
            ->sortDesc();

        if ($projectScores->isEmpty()) {
            // Clear any stale ranking from prior runs so the UI doesn't show outdated entries.
            EvaluationRanking::where('year', $year)->delete();

            return response()->json([
                'message' => 'Ningún proyecto tiene las ' . self::REQUIRED_EVALUATORS . ' evaluaciones completadas requeridas para entrar al ranking.',
            ], 422);
        }

        DB::transaction(function () use ($projectScores, $year) {
            // Remove existing ranking for this year
            EvaluationRanking::where('year', $year)->delete();

            $position = 1;
            foreach ($projectScores as $projectId => $avgScore) {
                EvaluationRanking::create([
                    'year'          => $year,
                    'project_id'    => $projectId,
                    'average_score' => round($avgScore, 2),
                    'rank_position' => $position++,
                ]);
            }
        });

        return $this->index($request);
    }

    /**
     * List available evaluators (committee_evaluator role).
     */
    public function evaluators(): JsonResponse
    {
        $evaluators = \App\Models\User::whereHas('roles', fn ($q) => $q->where('slug', 'committee_evaluator'))
            ->select('id', 'first_name', 'last_name', 'institutional_email')
            ->get()
            ->map(fn ($u) => [
                'id'    => $u->id,
                'name'  => $u->full_name,
                'email' => $u->institutional_email,
            ]);

        return response()->json($evaluators);
    }
}
