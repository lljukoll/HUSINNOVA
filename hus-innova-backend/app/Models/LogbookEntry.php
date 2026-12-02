<?php

namespace App\Models;

use App\Traits\HasUuid;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LogbookEntry extends Model
{
    use HasUuid;

    protected $fillable = [
        'project_id', 'author_user_id', 'activity_type_id', 'content',
        'pilot_objective', 'pilot_variables', 'pilot_execution_period',
        'pilot_preliminary_result', 'pilot_evidence_description',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_user_id');
    }

    public function activityType(): BelongsTo
    {
        return $this->belongsTo(ActivityType::class);
    }

    public function stakeholderGroups(): BelongsToMany
    {
        return $this->belongsToMany(StakeholderGroup::class, 'logbook_entry_stakeholder_group')
            ->withPivot('description');
    }

    public function files(): HasMany
    {
        return $this->hasMany(LogbookEntryFile::class);
    }
}
