<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\EvaluationStatus;
use App\Http\Controllers\Controller;
use App\Http\Resources\CertificateResource;
use App\Models\Certificate;
use App\Models\Evaluation;
use App\Models\EvaluationRanking;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CertificateController extends Controller
{
    /**
     * Returns the count of evaluations for projects of the given year that are not yet completed.
     * Certificates require all evaluators to finish so the ranking is final.
     */
    private function pendingEvaluationsForYear(int $year): int
    {
        return Evaluation::whereHas('project', fn ($q) => $q->whereYear('created_at', $year))
            ->where('status', '!=', EvaluationStatus::Completed)
            ->count();
    }

    /**
     * List certificates.
     * - Admin/Professional: all certificates.
     * - Others: only their own.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Certificate::with(['project.proposal', 'project.evaluation', 'project.activeMembers', 'user'])
            ->orderByDesc('issued_at');

        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            $query->where('user_id', $user->id);
        }

        $certificates = $query->paginate($request->input('per_page', 50));

        return CertificateResource::collection($certificates)->response();
    }

    /**
     * Generate certificates for all active members of a project.
     * Requires completed evaluation. Admin/Professional only.
     */
    public function generate(Request $request, Project $project): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'No autorizado.');
        }

        // Require completed evaluation
        if (!$project->evaluation || $project->evaluation->status->value !== 'completed') {
            return response()->json([
                'message' => 'El proyecto debe tener una evaluación completada antes de emitir certificados.',
            ], 422);
        }

        // Require project to be in top 3 of its year's ranking
        $ranking = EvaluationRanking::where('project_id', $project->id)
            ->orderBy('rank_position')
            ->first();

        if (!$ranking) {
            return response()->json([
                'message' => 'El ranking aún no ha sido calculado para este proyecto. Calcula el ranking del año antes de emitir certificados.',
            ], 422);
        }

        if ($ranking->rank_position > 3) {
            return response()->json([
                'message' => "Solo los 3 primeros proyectos del ranking reciben certificado. Este proyecto está en la posición {$ranking->rank_position}.",
            ], 422);
        }

        $pending = $this->pendingEvaluationsForYear((int) $ranking->year);
        if ($pending > 0) {
            return response()->json([
                'message' => "No se pueden emitir certificados hasta que todos los evaluadores terminen sus evaluaciones del año {$ranking->year}. Faltan {$pending} evaluación(es) por completar.",
            ], 422);
        }

        $request->validate([
            'signed_by_director'             => 'required|string|max:200',
            'signed_by_research_subdirector' => 'required|string|max:200',
        ]);

        $members = $project->activeMembers()->with('user')->get();

        if ($members->isEmpty()) {
            return response()->json(['message' => 'El proyecto no tiene miembros activos.'], 422);
        }

        $generatedCount = 0;

        foreach ($members as $member) {
            $exists = Certificate::where('project_id', $project->id)
                ->where('user_id', $member->user_id)
                ->exists();

            if (!$exists) {
                Certificate::create([
                    'project_id'                     => $project->id,
                    'user_id'                        => $member->user_id,
                    'signed_by_director'             => $request->input('signed_by_director'),
                    'signed_by_research_subdirector' => $request->input('signed_by_research_subdirector'),
                    'issued_at'                      => now(),
                    'certificate_file_path'          => '',
                ]);
                $generatedCount++;
            }
        }

        if ($generatedCount === 0) {
            return response()->json(['message' => 'Todos los miembros ya tienen certificados generados.'], 422);
        }

        return response()->json([
            'message' => "{$generatedCount} certificado(s) generado(s) exitosamente.",
            'count'   => $generatedCount,
        ], 201);
    }

    /**
     * Show a single certificate.
     */
    public function show(Certificate $certificate): JsonResponse
    {
        $user = request()->user();

        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            if ($certificate->user_id !== $user->id) {
                abort(403, 'No autorizado.');
            }
        }

        $certificate->load(['project.proposal', 'project.evaluation', 'project.activeMembers', 'user']);

        return (new CertificateResource($certificate))->response();
    }

    /**
     * List projects eligible for certificate generation (have completed evaluation).
     * Admin/Professional only.
     */
    public function eligibleProjects(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'No autorizado.');
        }

        // Only top 3 of each year's ranking are eligible for certificates
        $rankings = EvaluationRanking::with(['project.proposal', 'project.evaluation', 'project.certificates', 'project.activeMembers'])
            ->where('rank_position', '<=', 3)
            ->orderByDesc('year')
            ->orderBy('rank_position')
            ->get();

        // Cache pending counts per year so we don't requery for each project of the same year.
        $pendingByYear = $rankings
            ->pluck('year')
            ->unique()
            ->mapWithKeys(fn ($year) => [(int) $year => $this->pendingEvaluationsForYear((int) $year)]);

        $projects = $rankings
            ->filter(fn ($r) => $r->project !== null)
            ->map(fn ($r) => [
                'id'                          => $r->project->id,
                'name'                        => $r->project->name,
                'proposal_title'              => $r->project->proposal?->title,
                'final_score'                 => $r->project->evaluation ? (float) $r->project->evaluation->final_score : (float) $r->average_score,
                'rank_position'               => $r->rank_position,
                'year'                        => (int) $r->year,
                'members_count'               => $r->project->activeMembers->count(),
                'certificates_count'          => $r->project->certificates->count(),
                'certificates_pending'        => max(0, $r->project->activeMembers->count() - $r->project->certificates->count()),
                'year_pending_evaluations'    => $pendingByYear[(int) $r->year] ?? 0,
                'year_evaluations_completed'  => ($pendingByYear[(int) $r->year] ?? 0) === 0,
            ])
            ->values();

        return response()->json(['data' => $projects]);
    }
}
