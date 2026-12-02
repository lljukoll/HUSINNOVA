<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ValidationReportResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'         => $this->id,
            'project_id' => $this->project_id,
            'traffic_light' => [
                'value' => $this->traffic_light?->value,
                'label' => $this->traffic_light?->label(),
            ],
            'summary'    => $this->summary,
            'final_report_file' => $this->final_report_file_path ? [
                'url'           => asset('storage/' . $this->final_report_file_path),
                'original_name' => $this->final_report_original_name,
                'page_count'    => $this->final_report_page_count,
            ] : null,
            'submitted_by' => $this->whenLoaded('submittedBy', fn () => [
                'id'   => $this->submittedBy->id,
                'name' => $this->submittedBy->first_name . ' ' . $this->submittedBy->last_name,
            ]),
            'submitted_at' => $this->submitted_at?->toISOString(),
            'indicators'   => ValidationIndicatorResource::collection($this->whenLoaded('indicators')),
            'self_evaluation' => $this->whenLoaded('project', function () {
                $se = $this->project->selfEvaluation;
                if (!$se) return null;
                return [
                    'scores'       => $se->scores,
                    'evaluated_by' => $se->evaluatedBy?->full_name,
                    'updated_at'   => $se->updated_at?->toISOString(),
                ];
            }),
            'project'      => new ProjectResource($this->whenLoaded('project')),
            'created_at'   => $this->created_at->toISOString(),
            'updated_at'   => $this->updated_at->toISOString(),
        ];
    }
}
