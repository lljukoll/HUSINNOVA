<?php

namespace App\Http\Requests;

use App\Enums\InnovationApproachType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProposalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'                          => 'required|string|max:140',
            'description'                    => 'required|string',
            'institutional_email'            => 'required|email|max:255',
            'proposed_solution'              => 'required|string',
            'expected_benefit'               => 'required|string',
            'innovation_approach_type'       => ['required', Rule::enum(InnovationApproachType::class)],
            'innovation_approach_explanation' => 'nullable|string',
            'execution_timeline'             => 'required|date|after:today',
            'public_matrix_efficiency'              => 'nullable|integer|min:1|max:5',
            'public_matrix_user_experience'         => 'nullable|integer|min:1|max:5',
            'public_matrix_cost_effectiveness'      => 'nullable|integer|min:1|max:5',
            'public_matrix_social_appropriation'    => 'nullable|integer|min:1|max:5',
            'public_matrix_scalability'             => 'nullable|integer|min:1|max:5',
            'hospital_process_id'            => 'required|exists:hospital_processes,id',
            'hospital_subprocess_id'         => 'nullable|exists:hospital_subprocesses,id',

            // Pivot relations
            'value_dimension_ids'            => 'required|array|min:1',
            'value_dimension_ids.*'          => 'exists:institutional_value_dimensions,id',
            'innovation_type_ids'            => 'required|array|min:1',
            'innovation_type_ids.*'          => 'exists:innovation_types,id',
            'expected_impact_ids'            => 'required|array|min:1',
            'expected_impact_ids.*'          => 'exists:expected_impacts,id',
            'obstacle_ids'                   => 'nullable|array',
            'obstacle_ids.*.id'              => 'exists:obstacles,id',
            'obstacle_ids.*.justification'   => 'nullable|string',
            'required_resource_ids'          => 'nullable|array',
            'required_resource_ids.*'        => 'exists:required_resource_types,id',
            'talent_profile_ids'                        => 'nullable|array',
            'talent_profile_ids.*'                      => 'exists:talent_profiles,id',

            // Invitations (email per talent profile)
            'talent_profile_invitations'                => 'nullable|array',
            'talent_profile_invitations.*.talent_profile_id' => 'nullable|exists:talent_profiles,id',
            'talent_profile_invitations.*.email'        => 'required_with:talent_profile_invitations.*|email',
        ];
    }

    public function messages(): array
    {
        return [
            'title.max'                => 'El titulo no puede exceder 140 caracteres.',
            'execution_timeline.after' => 'La fecha de ejecucion debe ser posterior a hoy.',
            'value_dimension_ids.required' => 'Debe seleccionar al menos una dimension de valor.',
            'innovation_type_ids.required' => 'Debe seleccionar al menos un tipo de innovacion.',
            'expected_impact_ids.required' => 'Debe seleccionar al menos un impacto esperado.',
        ];
    }
}
