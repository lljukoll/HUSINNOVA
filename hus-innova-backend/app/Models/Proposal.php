<?php

namespace App\Models;

use App\Enums\InnovationApproachType;
use App\Enums\ProposalStatus;
use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Proposal extends Model
{
    use HasUuid, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'institutional_email',
        'proposed_solution',
        'expected_benefit',
        'innovation_approach_type',
        'innovation_approach_explanation',
        'execution_timeline',
        'public_matrix_efficiency',
        'public_matrix_user_experience',
        'public_matrix_cost_effectiveness',
        'public_matrix_social_appropriation',
        'public_matrix_scalability',
        'hospital_process_id',
        'hospital_subprocess_id',
        'leader_user_id',
        'status',
        'minimum_requirements_met',
        'submitted_at',
        'accepted_at',
        'rejected_at',
        'rejection_reason',
        'rejection_checklist',
    ];

    protected function casts(): array
    {
        return [
            'status' => ProposalStatus::class,
            'innovation_approach_type' => InnovationApproachType::class,
            'execution_timeline' => 'date',
            'minimum_requirements_met' => 'boolean',
            'submitted_at' => 'datetime',
            'accepted_at' => 'datetime',
            'rejected_at' => 'datetime',
            'rejection_checklist' => 'array',
        ];
    }

    // Relationships
    public function leader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'leader_user_id');
    }

    public function hospitalProcess(): BelongsTo
    {
        return $this->belongsTo(HospitalProcess::class);
    }

    public function project(): HasOne
    {
        return $this->hasOne(Project::class);
    }

    public function valueDimensions(): BelongsToMany
    {
        return $this->belongsToMany(InstitutionalValueDimension::class, 'proposal_value_dimension');
    }

    public function innovationTypes(): BelongsToMany
    {
        return $this->belongsToMany(InnovationType::class, 'proposal_innovation_type');
    }

    public function expectedImpacts(): BelongsToMany
    {
        return $this->belongsToMany(ExpectedImpact::class, 'proposal_expected_impact');
    }

    public function obstacles(): BelongsToMany
    {
        return $this->belongsToMany(Obstacle::class, 'proposal_obstacle')->withPivot('justification');
    }

    public function requiredResources(): BelongsToMany
    {
        return $this->belongsToMany(RequiredResourceType::class, 'proposal_required_resource');
    }

    public function talentProfiles(): BelongsToMany
    {
        return $this->belongsToMany(TalentProfile::class, 'proposal_talent_profile');
    }

    public function minimumRequirementChecks(): HasMany
    {
        return $this->hasMany(MinimumRequirementCheck::class);
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(ProposalInvitation::class);
    }
}
