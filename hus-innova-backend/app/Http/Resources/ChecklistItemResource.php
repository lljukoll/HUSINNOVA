<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ChecklistItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'            => $this->id,
            'criterion'     => $this->whenLoaded('criterion', fn () => [
                'id'          => $this->criterion->id,
                'name'        => $this->criterion->name,
                'description' => $this->criterion->description,
            ]),
            'is_compliant'  => $this->is_compliant,
            'observations'  => $this->observations,
        ];
    }
}
