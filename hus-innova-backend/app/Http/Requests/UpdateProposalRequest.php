<?php

namespace App\Http\Requests;

use App\Enums\InnovationApproachType;
use App\Enums\ProposalStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProposalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->route('proposal')->status === ProposalStatus::Draft;
    }

    public function rules(): array
    {
        return [
            'title'                          => 'sometimes|string|max:140',
            'description'                    => 'sometimes|string',
            'institutional_email'            => 'sometimes|email|max:255',
            'proposed_solution'              => 'sometimes|string',
            'expected_benefit'               => 'sometimes|string',
            'innovation_approach_type'       => ['sometimes', Rule::enum(InnovationApproachType::class)],
            'innovation_approach_explanation' => 'nullable|string',
            'execution_timeline'             => 'sometimes|date|after:today',
            'public_matrix_efficiency'              => 'nullable|integer|min:1|max:5',
            'public_matrix_user_experience'         => 'nullable|integer|min:1|max:5',
            'public_matrix_cost_effectiveness'      => 'nullable|integer|min:1|max:5',
            'public_matrix_social_appropriation'    => 'nullable|integer|min:1|max:5',
            'public_matrix_scalability'             => 'nullable|integer|min:1|max:5',
            'hospital_process_id'            => 'sometimes|exists:hospital_processes,id',
            'hospital_subprocess_id'         => 'nullable|exists:hospital_subprocesses,id',

            'value_dimension_ids'            => 'sometimes|array|min:1',
            'value_dimension_ids.*'          => 'exists:institutional_value_dimensions,id',
            'innovation_type_ids'            => 'sometimes|array|min:1',
            'innovation_type_ids.*'          => 'exists:innovation_types,id',
            'expected_impact_ids'            => 'sometimes|array|min:1',
            'expected_impact_ids.*'          => 'exists:expected_impacts,id',
            'obstacle_ids'                   => 'nullable|array',
            'obstacle_ids.*.id'              => 'exists:obstacles,id',
            'obstacle_ids.*.justification'   => 'nullable|string',
            'required_resource_ids'          => 'nullable|array',
            'required_resource_ids.*'        => 'exists:required_resource_types,id',
            'talent_profile_ids'             => 'nullable|array',
            'talent_profile_ids.*'           => 'exists:talent_profiles,id',
        ];
    }
}
