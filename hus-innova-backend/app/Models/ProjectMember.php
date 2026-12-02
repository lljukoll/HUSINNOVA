<?php

namespace App\Models;

use App\Enums\MemberRole;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectMember extends Model
{
    protected $fillable = ['project_id', 'user_id', 'role', 'stakeholder_group_id', 'joined_at', 'left_at', 'is_active'];

    protected function casts(): array
    {
        return [
            'role' => MemberRole::class,
            'is_active' => 'boolean',
            'joined_at' => 'datetime',
            'left_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function stakeholderGroup(): BelongsTo
    {
        return $this->belongsTo(StakeholderGroup::class);
    }
}
