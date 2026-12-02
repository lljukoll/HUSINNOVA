<?php

namespace App\Models;

use App\Enums\ChecklistStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Checklist extends Model
{
    protected $fillable = ['project_id', 'reviewer_user_id', 'overall_status', 'reviewed_at'];

    protected function casts(): array
    {
        return [
            'overall_status' => ChecklistStatus::class,
            'reviewed_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewer_user_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(ChecklistItem::class);
    }

    public function adjustmentLogs(): HasMany
    {
        return $this->hasMany(ChecklistAdjustmentLog::class);
    }
}
