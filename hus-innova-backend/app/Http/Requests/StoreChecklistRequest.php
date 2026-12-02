<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreChecklistRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'items'                          => 'required|array|min:1',
            'items.*.checklist_criterion_id' => 'required|exists:checklist_criteria,id',
            'items.*.is_compliant'           => 'required|boolean',
            'items.*.observations'           => 'nullable|string|max:1000',
        ];
    }
}
