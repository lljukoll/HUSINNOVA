<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\ProjectSelfEvaluation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectSelfEvaluationController extends Controller
{
    // Keys must match proposal public_matrix_* column suffixes
    public const CRITERIA = [
        'efficiency'           => 'Eficiencia',
        'user_experience'      => 'Experiencia del Usuario',
        'cost_effectiveness'   => 'Costo-Efectividad',
        'social_appropriation' => 'Apropiación Social',
        'scalability'          => 'Escalabilidad',
    ];

    public function show(Project $project): JsonResponse
    {
        $project->load('proposal');
        $se = $project->selfEvaluation;

        $proposalMatrix = array_filter([
            'efficiency'           => $project->proposal?->public_matrix_efficiency,
            'user_experience'      => $project->proposal?->public_matrix_user_experience,
            'cost_effectiveness'   => $project->proposal?->public_matrix_cost_effectiveness,
            'social_appropriation' => $project->proposal?->public_matrix_social_appropriation,
            'scalability'          => $project->proposal?->public_matrix_scalability,
        ], fn ($v) => $v !== null);

        if (!$se) {
            return response()->json([
                'data'            => null,
                'proposal_matrix' => $proposalMatrix,
                'criteria'        => self::CRITERIA,
            ]);
        }

        $se->load('evaluatedBy');

        return response()->json([
            'data'            => $this->format($se),
            'proposal_matrix' => $proposalMatrix,
            'criteria'        => self::CRITERIA,
        ]);
    }

    public function store(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();

        if (!$user->isAdmin() && !$user->isLeaderOf($project)) {
            abort(403, 'Solo el líder del proyecto puede completar la autoevaluación.');
        }

        $request->validate([
            'scores'                         => 'required|array',
            'scores.*.score'                 => 'required|integer|min:1|max:5',
            'scores.*.justification'         => 'required|string|min:5|max:1000',
        ]);

        $se = ProjectSelfEvaluation::updateOrCreate(
            ['project_id' => $project->id],
            [
                'evaluated_by_user_id' => $user->id,
                'scores'               => $request->input('scores'),
            ]
        );

        $se->load('evaluatedBy');

        return response()->json([
            'data' => $this->format($se),
        ], 201);
    }

    private function format(ProjectSelfEvaluation $se): array
    {
        return [
            'id'           => $se->id,
            'scores'       => $se->scores,
            'criteria'     => self::CRITERIA,
            'evaluated_by' => $se->evaluatedBy?->full_name,
            'updated_at'   => $se->updated_at?->toISOString(),
        ];
    }
}
