<?php

namespace App\Models;

use App\Enums\ProjectProgressState;
use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Project extends Model
{
    use HasUuid;

    protected $fillable = [
        'proposal_id',
        'name',
        'slug',
        'progress_state',
    ];

    protected function casts(): array
    {
        return [
            'progress_state' => ProjectProgressState::class,
        ];
    }

    // Relationships
    public function proposal(): BelongsTo
    {
        return $this->belongsTo(Proposal::class);
    }

    public function members(): HasMany
    {
        return $this->hasMany(ProjectMember::class);
    }

    public function activeMembers(): HasMany
    {
        return $this->hasMany(ProjectMember::class)->where('is_active', true);
    }

    public function joinRequests(): HasMany
    {
        return $this->hasMany(JoinRequest::class);
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(ProjectInvitation::class);
    }

    public function logbookEntries(): HasMany
    {
        return $this->hasMany(LogbookEntry::class);
    }

    public function selfEvaluation(): HasOne
    {
        return $this->hasOne(\App\Models\ProjectSelfEvaluation::class);
    }

    public function validationReport(): HasOne
    {
        return $this->hasOne(ValidationReport::class);
    }

    public function checklists(): HasMany
    {
        return $this->hasMany(Checklist::class);
    }

    public function evaluations(): HasMany
    {
        return $this->hasMany(Evaluation::class);
    }

    public function evaluation(): HasOne
    {
        return $this->hasOne(Evaluation::class)->latestOfMany();
    }

    public function certificates(): HasMany
    {
        return $this->hasMany(Certificate::class);
    }
}
