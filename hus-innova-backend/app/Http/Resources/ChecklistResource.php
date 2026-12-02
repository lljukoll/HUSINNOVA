<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChecklistResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'project_id'     => $this->project_id,
            'overall_status' => [
                'value' => $this->overall_status->value,
                'label' => match ($this->overall_status->value) {
                    'pending'        => 'Pendiente',
                    'compliant'      => 'Conforme',
                    'non_compliant'  => 'No Conforme',
                    'in_adjustments' => 'En Ajustes',
                },
            ],
            'reviewer' => $this->whenLoaded('reviewer', fn () => [
                'id'   => $this->reviewer->id,
                'name' => $this->reviewer->first_name . ' ' . $this->reviewer->last_name,
            ]),
            'reviewed_at' => $this->reviewed_at?->toISOString(),
            'items'       => ChecklistItemResource::collection($this->whenLoaded('items')),
            'adjustment_logs' => ChecklistAdjustmentLogResource::collection($this->whenLoaded('adjustmentLogs')),
            'project'    => new ProjectResource($this->whenLoaded('project')),
            'created_at' => $this->created_at->toISOString(),
            'updated_at' => $this->updated_at->toISOString(),
        ];
    }
}
