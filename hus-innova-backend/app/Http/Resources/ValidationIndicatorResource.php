<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ValidationIndicatorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'             => $this->id,
            'indicator_name' => $this->indicator_name,
            'pre_value'      => (float) $this->pre_value,
            'post_value'     => (float) $this->post_value,
            'unit'           => $this->unit,
            'sort_order'     => $this->sort_order,
        ];
    }
}
