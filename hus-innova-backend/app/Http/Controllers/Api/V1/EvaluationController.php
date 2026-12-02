<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ChecklistStatus;
use App\Enums\EvaluationStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\EvaluationResource;
use App\Models\Evaluation;
use App\Models\EvaluationRubricCriterion;
use App\Models\Project;
use App\Models\User;
use App\Notifications\AllEvaluationsCompletedForProfessional;
use App\Notifications\EvaluationAssigned;
use App\Notifications\EvaluationCompletedForProfessional;
use App\Notifications\EvaluationDelegated;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class EvaluationController extends Controller
{
    /**
     * List evaluations.
     * - Professional/Admin: all evaluations with project info.
     * - Evaluator: only their own evaluations.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        // Marcar como vencidas las evaluaciones cuyo plazo ya pasó. Esto se ejecuta de forma
        // perezosa cuando alguien lista evaluaciones, por si el cron diario aún no las atrapó.
        $this->markStaleAsExpired();

        $query = Evaluation::with(['project.proposal', 'evaluator', 'scores.rubricCriterion'])
            ->orderBy('created_at', 'desc');

        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            // Evaluator/control only sees own assignments
            $query->where(function ($q) use ($user) {
                $q->where('evaluator_user_id', $user->id)
                  ->orWhere('delegated_to_user_id', $user->id);
            });
        }

        $evaluations = $query->paginate($request->input('per_page', 20));

        return EvaluationResource::collection($evaluations)->response();
    }

    /**
     * Marca como "expired" todas las evaluaciones cuyo plazo ya pasó y que aún no estén
     * completadas, bloqueadas por COI o ya vencidas. Pensado para ejecutarse de forma
     * perezosa al listar/mostrar evaluaciones, así no dependemos sólo del cron diario.
     *
     * Va envuelto en try/catch porque, hasta que la migración del ENUM no se aplique,
     * el UPDATE va a tirar un SQLSTATE truncation y romper el listado. Si falla,
     * dejamos un log y seguimos: las vencidas igual van a aparecer como "Vence: <fecha>"
     * con sla_breached=true en cuanto el cron / la migración estén al día.
     */
    private function markStaleAsExpired(): void
    {
        try {
            Evaluation::query()
                ->whereNotNull('sla_deadline')
                ->where('sla_deadline', '<', now())
                ->whereNotIn('status', [
                    EvaluationStatus::Completed->value,
                    EvaluationStatus::Expired->value,
                    EvaluationStatus::Blocked->value,
                ])
                ->update([
                    'status'       => EvaluationStatus::Expired->value,
                    'sla_breached' => true,
                    'is_blocked'   => true,
                    'updated_at'   => now(),
                ]);
        } catch (\Throwable $e) {
            Log::warning('markStaleAsExpired falló (¿falta correr migrate?): ' . $e->getMessage());
        }
    }

    /**
     * Assign an evaluator to a project (innovation_professional only).
     */
    public function assign(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'No autorizado.');
        }

        $request->validate([
            'evaluator_user_id' => 'required|exists:users,id',
        ]);

        $evaluatorUser = User::findOrFail($request->input('evaluator_user_id'));
        if (!$evaluatorUser->isEvaluator()) {
            return response()->json(['message' => 'El usuario seleccionado no es evaluador del comité.'], 422);
        }

        // Checklist gate: cannot send to committee until the latest checklist is compliant
        $latestChecklist = $project->checklists()->latest('created_at')->first();
        if (!$latestChecklist || $latestChecklist->overall_status !== ChecklistStatus::Compliant) {
            $statusLabel = $latestChecklist?->overall_status?->value ?? 'no diligenciada';
            return response()->json([
                'message' => "No se puede asignar evaluador: la lista de chequeo debe estar 'Conforme' antes del envío al comité (estado actual: {$statusLabel}).",
            ], 422);
        }

        // Block only if this specific evaluator is already assigned to this project
        $alreadyAssigned = Evaluation::where('project_id', $project->id)
            ->where('evaluator_user_id', $evaluatorUser->id)
            ->exists();

        if ($alreadyAssigned) {
            return response()->json(['message' => 'Este evaluador ya está asignado a este proyecto.'], 422);
        }

        $evaluation = Evaluation::create([
            'project_id'        => $project->id,
            'evaluator_user_id' => $evaluatorUser->id,
            'status'            => EvaluationStatus::Pending,
            'sla_deadline'      => Carbon::now()->addWeekdays(5),
            'assigned_at'       => now(),
        ]);

        $evaluation->load(['project.proposal', 'evaluator', 'scores.rubricCriterion']);

        $evaluatorUser->notify(new EvaluationAssigned($evaluation));

        return (new EvaluationResource($evaluation))->response()->setStatusCode(201);
    }

    /**
     * Show a single evaluation with rubric criteria and existing scores.
     */
    public function show(Evaluation $evaluation): JsonResponse
    {
        $user = request()->user();

        // Only the assigned evaluator, professional, or admin can view
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            if ($evaluation->evaluator_user_id !== $user->id && $evaluation->delegated_to_user_id !== $user->id) {
                abort(403, 'No autorizado.');
            }
        }

        // Marcar al vuelo como vencida si su plazo ya pasó y todavía está pendiente / en progreso / delegada
        if (
            $evaluation->sla_deadline
            && $evaluation->sla_deadline->isPast()
            && !in_array($evaluation->status, [
                EvaluationStatus::Completed,
                EvaluationStatus::Expired,
                EvaluationStatus::Blocked,
            ], true)
        ) {
            try {
                $evaluation->update([
                    'status'       => EvaluationStatus::Expired,
                    'sla_breached' => true,
                    'is_blocked'   => true,
                ]);
                $evaluation->refresh();
            } catch (\Throwable $e) {
                Log::warning('No se pudo marcar la evaluación como expired (¿falta correr migrate?): ' . $e->getMessage());
            }
        }

        $evaluation->load([
            'project.proposal',
            'project.validationReport.indicators',
            'project.selfEvaluation.evaluatedBy',
            'evaluator',
            'scores.rubricCriterion',
        ]);

        $rubricCriteria = EvaluationRubricCriterion::orderBy('sort_order')->get();

        $validationReport = null;
        if ($report = $evaluation->project?->validationReport) {
            $validationReport = [
                'traffic_light' => [
                    'value' => $report->traffic_light?->value,
                    'label' => $report->traffic_light?->label(),
                ],
                'summary'      => $report->summary,
                'submitted_at' => $report->submitted_at?->toISOString(),
                'final_report_file' => $report->final_report_file_path ? [
                    'url'           => asset('storage/' . $report->final_report_file_path),
                    'original_name' => $report->final_report_original_name,
                ] : null,
                'indicators' => $report->indicators->map(fn ($ind) => [
                    'indicator_name' => $ind->indicator_name,
                    'pre_value'      => $ind->pre_value,
                    'post_value'     => $ind->post_value,
                    'unit'           => $ind->unit,
                ])->values(),
            ];
        }

        // Autoevaluación de la Matriz de Valor Público que diligenció el líder al cerrar el proyecto.
        // Se la enviamos al evaluador para que pueda contrastarla con la matriz original de la propuesta.
        $selfEvaluation = null;
        $proposal = $evaluation->project?->proposal;
        $proposalMatrix = $proposal ? array_filter([
            'efficiency'           => $proposal->public_matrix_efficiency,
            'user_experience'      => $proposal->public_matrix_user_experience,
            'cost_effectiveness'   => $proposal->public_matrix_cost_effectiveness,
            'social_appropriation' => $proposal->public_matrix_social_appropriation,
            'scalability'          => $proposal->public_matrix_scalability,
        ], fn ($v) => $v !== null) : [];

        if ($se = $evaluation->project?->selfEvaluation) {
            $selfEvaluation = [
                'data' => [
                    'id'           => $se->id,
                    'scores'       => $se->scores,
                    'evaluated_by' => $se->evaluatedBy?->full_name,
                    'updated_at'   => $se->updated_at?->toISOString(),
                ],
                'proposal_matrix' => $proposalMatrix,
                'criteria'        => ProjectSelfEvaluationController::CRITERIA,
            ];
        } elseif (!empty($proposalMatrix)) {
            // Aún sin autoevaluación pero el líder declaró la matriz en la propuesta:
            // mostrar al menos la matriz original.
            $selfEvaluation = [
                'data'            => null,
                'proposal_matrix' => $proposalMatrix,
                'criteria'        => ProjectSelfEvaluationController::CRITERIA,
            ];
        }

        return response()->json([
            'data'              => new EvaluationResource($evaluation),
            'rubric_criteria'   => $rubricCriteria,
            'validation_report' => $validationReport,
            'self_evaluation'   => $selfEvaluation,
        ]);
    }

    /**
     * Evaluator declares conflict of interest.
     */
    public function declareConflict(Request $request, Evaluation $evaluation): JsonResponse
    {
        $user = $request->user();

        if ($evaluation->evaluator_user_id !== $user->id) {
            abort(403, 'Solo el evaluador asignado puede declarar conflicto de interés.');
        }

        if ($evaluation->status !== EvaluationStatus::Pending && $evaluation->status !== EvaluationStatus::InProgress) {
            return response()->json(['message' => 'No se puede declarar conflicto en el estado actual.'], 422);
        }

        $request->validate([
            'reason' => 'required|string|min:20',
        ]);

        // Find an internal_control_chief to take over
        $internalChief = User::whereHas('roles', fn ($q) => $q->where('slug', 'internal_control_chief'))
            ->where('is_active', true)
            ->first();

        $updateData = [
            'conflict_of_interest' => true,
            'conflict_reason'      => $request->input('reason'),
            'is_blocked'           => true,
            'status'               => EvaluationStatus::Blocked,
        ];

        if ($internalChief) {
            $updateData['delegated_to_user_id'] = $internalChief->id;
            $updateData['is_blocked']           = false;
            $updateData['status']               = EvaluationStatus::InProgress;
        }

        $evaluation->update($updateData);

        if ($internalChief) {
            $internalChief->notify(new EvaluationDelegated($evaluation));
        }

        $evaluation->load(['project.proposal', 'evaluator', 'scores.rubricCriterion']);

        return (new EvaluationResource($evaluation))->response();
    }

    /**
     * Save/update rubric scores.
     */
    public function saveScores(Request $request, Evaluation $evaluation): JsonResponse
    {
        $user = $request->user();

        $canEvaluate = $evaluation->evaluator_user_id === $user->id
            || $evaluation->delegated_to_user_id === $user->id;

        if (!$canEvaluate) {
            abort(403, 'No autorizado para evaluar.');
        }

        if ($evaluation->status === EvaluationStatus::Completed || $evaluation->status === EvaluationStatus::Blocked) {
            return response()->json(['message' => 'La evaluación ya fue completada o está bloqueada.'], 422);
        }

        if ($evaluation->status === EvaluationStatus::Expired) {
            return response()->json([
                'message' => 'El plazo de esta evaluación venció. Solicita al profesional de innovación que la reactive antes de continuar.',
            ], 422);
        }

        $request->validate([
            'scores'                    => 'required|array|min:1',
            'scores.*.rubric_criterion_id' => 'required|exists:evaluation_rubric_criteria,id',
            'scores.*.score'            => 'required|integer|min:1|max:5',
            'scores.*.comments'         => 'nullable|string',
        ]);

        foreach ($request->input('scores') as $scoreData) {
            $evaluation->scores()->updateOrCreate(
                ['rubric_criterion_id' => $scoreData['rubric_criterion_id']],
                [
                    'score'    => $scoreData['score'],
                    'comments' => $scoreData['comments'] ?? null,
                ]
            );
        }

        $evaluation->update(['status' => EvaluationStatus::InProgress]);
        $evaluation->load(['project.proposal', 'evaluator', 'scores.rubricCriterion']);

        return (new EvaluationResource($evaluation))->response();
    }

    /**
     * Complete the evaluation (calculate final score).
     */
    public function complete(Evaluation $evaluation): JsonResponse
    {
        $user = request()->user();

        $canEvaluate = $evaluation->evaluator_user_id === $user->id
            || $evaluation->delegated_to_user_id === $user->id;

        if (!$canEvaluate) {
            abort(403, 'No autorizado.');
        }

        if ($evaluation->status === EvaluationStatus::Completed) {
            return response()->json(['message' => 'La evaluación ya está completada.'], 422);
        }

        if ($evaluation->status === EvaluationStatus::Expired) {
            return response()->json([
                'message' => 'El plazo de esta evaluación venció. Solicita al profesional de innovación que la reactive antes de completarla.',
            ], 422);
        }

        $criteria = EvaluationRubricCriterion::orderBy('sort_order')->get();
        $scoredIds = $evaluation->scores()->pluck('rubric_criterion_id')->toArray();

        $missingCriteria = $criteria->filter(fn ($c) => !in_array($c->id, $scoredIds));
        if ($missingCriteria->isNotEmpty()) {
            return response()->json([
                'message' => 'Faltan criterios por evaluar: ' . $missingCriteria->pluck('name')->implode(', '),
            ], 422);
        }

        // Calculate final score: sum(score * weight_percent / 5)
        $finalScore = 0;
        $evaluation->load('scores.rubricCriterion');
        foreach ($evaluation->scores as $score) {
            $finalScore += $score->score * $score->rubricCriterion->weight_percent / 5;
        }

        $evaluation->update([
            'status'       => EvaluationStatus::Completed,
            'final_score'  => round($finalScore, 2),
            'completed_at' => now(),
        ]);

        $evaluation->load(['project.proposal', 'evaluator', 'delegatedTo', 'scores.rubricCriterion']);

        // Notify innovation_professionals (and admins) that this evaluator finished.
        $professionals = User::whereHas('roles', fn ($q) =>
                $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->where('is_active', true)
            ->get();

        if ($professionals->isNotEmpty()) {
            \Illuminate\Support\Facades\Notification::send(
                $professionals,
                new EvaluationCompletedForProfessional($evaluation)
            );

            // If every evaluation for this project is now complete, send the ranking-ready alert.
            $projectId = $evaluation->project_id;
            $remaining = Evaluation::where('project_id', $projectId)
                ->where('status', '!=', EvaluationStatus::Completed)
                ->count();

            if ($remaining === 0) {
                $totalEvaluations = Evaluation::where('project_id', $projectId)->count();
                \Illuminate\Support\Facades\Notification::send(
                    $professionals,
                    new AllEvaluationsCompletedForProfessional($evaluation->project, $totalEvaluations)
                );
            }
        }

        return (new EvaluationResource($evaluation))->response();
    }

    /**
     * Delegate a blocked evaluation to another user (admin/professional only).
     */
    public function delegate(Request $request, Evaluation $evaluation): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'No autorizado.');
        }

        if ($evaluation->status !== EvaluationStatus::Blocked) {
            return response()->json(['message' => 'Solo se pueden delegar evaluaciones bloqueadas.'], 422);
        }

        $request->validate([
            'delegate_to_user_id' => 'required|exists:users,id',
        ]);

        $delegateUser = User::findOrFail($request->input('delegate_to_user_id'));

        $evaluation->update([
            'delegated_to_user_id' => $delegateUser->id,
            'status'               => EvaluationStatus::Delegated,
            'is_blocked'           => false,
        ]);

        $evaluation->load(['project.proposal', 'evaluator', 'scores.rubricCriterion']);

        $delegateUser->notify(new EvaluationDelegated($evaluation));

        return (new EvaluationResource($evaluation))->response();
    }

    /**
     * Reactivate an expired evaluation by extending its SLA deadline.
     * Solo admin / innovation_professional pueden reactivarla.
     */
    public function reactivate(Request $request, Evaluation $evaluation): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'Solo el profesional de innovación o el administrador pueden reactivar una evaluación vencida.');
        }

        if ($evaluation->status !== EvaluationStatus::Expired) {
            return response()->json([
                'message' => 'Solo se pueden reactivar evaluaciones vencidas.',
            ], 422);
        }

        $request->validate([
            'extend_days' => 'nullable|integer|min:1|max:30',
        ]);

        $extendDays = (int) $request->input('extend_days', 5);

        // Si el evaluador alcanzó a guardar puntajes, vuelve a "in_progress"; si no, queda como "pending"
        $hasScores = $evaluation->scores()->exists();
        $newStatus = $hasScores ? EvaluationStatus::InProgress : EvaluationStatus::Pending;

        $evaluation->update([
            'status'       => $newStatus,
            'sla_deadline' => Carbon::now()->addWeekdays($extendDays),
            'sla_breached' => false,
            'is_blocked'   => false,
        ]);

        $evaluation->load(['project.proposal', 'evaluator', 'delegatedTo', 'scores.rubricCriterion']);

        // Notificar al evaluador (o al delegado si aplica) que tiene plazo nuevamente
        $assignee = $evaluation->delegated_to_user_id
            ? $evaluation->delegatedTo
            : $evaluation->evaluator;

        if ($assignee) {
            $assignee->notify(new EvaluationAssigned($evaluation));
        }

        return (new EvaluationResource($evaluation))->response();
    }
}
