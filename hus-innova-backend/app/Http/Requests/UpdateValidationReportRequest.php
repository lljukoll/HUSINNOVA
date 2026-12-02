<?php

namespace App\Http\Requests;

use App\Enums\TrafficLight;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateValidationReportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'traffic_light' => ['sometimes', Rule::enum(TrafficLight::class)],
            'summary'       => 'sometimes|string|min:3|max:2000',
            'final_report'  => 'nullable|file|mimes:pdf|max:20480',

            'indicators'                  => 'sometimes|array|min:1',
            'indicators.*.indicator_name' => 'required|string|max:255',
            'indicators.*.pre_value'      => 'required|numeric',
            'indicators.*.post_value'     => 'required|numeric',
            'indicators.*.unit'           => 'required|string|max:50',
        ];
    }
}
