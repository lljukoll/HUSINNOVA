<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChecklistAdjustmentLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'returned_by' => $this->whenLoaded('returnedBy', fn () => [
                'id'   => $this->returnedBy->id,
                'name' => $this->returnedBy->first_name . ' ' . $this->returnedBy->last_name,
            ]),
            'reason'         => $this->reason,
            'returned_at'    => $this->returned_at?->toISOString(),
            'resubmitted_at' => $this->resubmitted_at?->toISOString(),
        ];
    }
}
