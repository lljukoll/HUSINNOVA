<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreValidationReportRequest;
use App\Http\Requests\UpdateValidationReportRequest;
use App\Http\Resources\ValidationReportResource;
use App\Models\Project;
use App\Models\User;
use App\Models\ValidationReport;
use App\Notifications\ValidationReportSubmitted;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class ValidationReportController extends Controller
{
    /**
     * Get validation report for a project.
     */
    public function show(Project $project): JsonResponse
    {
        $report = $project->validationReport;

        if (!$report) {
            return response()->json(['message' => 'Este proyecto aún no tiene reporte de validación.'], 404);
        }

        Gate::authorize('view', $report);

        $report->load(['indicators', 'submittedBy', 'project.selfEvaluation.evaluatedBy']);

        return (new ValidationReportResource($report))->response();
    }

    /**
     * Create or update validation report for a project.
     */
    public function store(StoreValidationReportRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('create', [ValidationReport::class, $project]);

        if ($project->validationReport) {
            return response()->json(['message' => 'Este proyecto ya tiene un reporte. Use PUT para actualizar.'], 422);
        }

        $report = DB::transaction(function () use ($request, $project) {
            $data = [
                'project_id' => $project->id,
                'traffic_light' => $request->input('traffic_light'),
                'summary' => $request->input('summary'),
            ];

            if ($request->hasFile('final_report')) {
                $file = $request->file('final_report');
                $path = $file->store("validation-reports/{$project->id}", 'public');
                $data['final_report_file_path'] = $path;
                $data['final_report_original_name'] = $file->getClientOriginalName();
            }

            $report = ValidationReport::create($data);

            foreach ($request->input('indicators') as $i => $indicator) {
                $report->indicators()->create([
                    'indicator_name' => $indicator['indicator_name'],
                    'pre_value'      => $indicator['pre_value'],
                    'post_value'     => $indicator['post_value'],
                    'unit'           => $indicator['unit'],
                    'sort_order'     => $i + 1,
                ]);
            }

            return $report;
        });

        $report->load(['indicators', 'submittedBy', 'project.selfEvaluation.evaluatedBy']);

        return (new ValidationReportResource($report))
            ->response()
            ->setStatusCode(201);
    }

    /**
     * Update validation report.
     */
    public function update(UpdateValidationReportRequest $request, Project $project): ValidationReportResource
    {
        $report = $project->validationReport;

        if (!$report) {
            abort(404, 'Reporte no encontrado.');
        }

        Gate::authorize('update', $report);

        DB::transaction(function () use ($request, $report, $project) {
            $data = $request->only(['traffic_light', 'summary']);

            if ($request->hasFile('final_report')) {
                // Delete old file
                if ($report->final_report_file_path) {
                    Storage::disk('public')->delete($report->final_report_file_path);
                }
                $file = $request->file('final_report');
                $path = $file->store("validation-reports/{$project->id}", 'public');
                $data['final_report_file_path'] = $path;
                $data['final_report_original_name'] = $file->getClientOriginalName();
            }

            $report->update($data);

            if ($request->has('indicators')) {
                $report->indicators()->delete();
                foreach ($request->input('indicators') as $i => $indicator) {
                    $report->indicators()->create([
                        'indicator_name' => $indicator['indicator_name'],
                        'pre_value'      => $indicator['pre_value'],
                        'post_value'     => $indicator['post_value'],
                        'unit'           => $indicator['unit'],
                        'sort_order'     => $i + 1,
                    ]);
                }
            }
        });

        $report->load(['indicators', 'submittedBy', 'project.selfEvaluation.evaluatedBy']);

        return new ValidationReportResource($report);
    }

    /**
     * Submit the validation report.
     */
    public function submit(Project $project): ValidationReportResource
    {
        $report = $project->validationReport;

        if (!$report) {
            abort(404, 'Reporte no encontrado.');
        }

        Gate::authorize('submit', $report);

        $report->update([
            'submitted_by_user_id' => auth()->id(),
            'submitted_at' => now(),
        ]);

        $report->load(['indicators', 'submittedBy', 'project.selfEvaluation.evaluatedBy']);

        // Notificar a admins y profesionales de innovación
        User::whereHas('roles', fn ($q) => $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->each(fn ($u) => $u->notify(new ValidationReportSubmitted($report)));

        return new ValidationReportResource($report);
    }
}
