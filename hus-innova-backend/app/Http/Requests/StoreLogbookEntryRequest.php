<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLogbookEntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'activity_type_id'           => 'required|exists:activity_types,id',
            'content'                    => 'required|string|min:10',
            'pilot_objective'            => 'nullable|string',
            'pilot_variables'            => 'nullable|string',
            'pilot_execution_period'     => 'nullable|string',
            'pilot_preliminary_result'   => 'nullable|string',
            'pilot_evidence_description' => 'nullable|string',
            'stakeholder_groups'         => 'nullable|array',
            'stakeholder_groups.*.id'    => 'exists:stakeholder_groups,id',
            'stakeholder_groups.*.description' => 'nullable|string',
            'files'                      => 'nullable|array|max:5',
            'files.*'                    => 'file|max:10240',
        ];
    }

    public function messages(): array
    {
        return [
            'content.min'  => 'El contenido debe tener al menos 10 caracteres.',
            'files.max'    => 'Maximo 5 archivos por entrada.',
            'files.*.max'  => 'Cada archivo no debe exceder 10MB.',
        ];
    }
}
