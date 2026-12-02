<?php

namespace App\Models;

use App\Enums\EvaluationStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Evaluation extends Model
{
    protected $fillable = [
        'project_id', 'evaluator_user_id', 'conflict_of_interest', 'conflict_reason',
        'is_blocked', 'delegated_to_user_id', 'final_score', 'status',
        'sla_deadline', 'sla_breached', 'assigned_at', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => EvaluationStatus::class,
            'conflict_of_interest' => 'boolean',
            'is_blocked' => 'boolean',
            'sla_breached' => 'boolean',
            'final_score' => 'decimal:2',
            'sla_deadline' => 'datetime',
            'assigned_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function evaluator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'evaluator_user_id');
    }

    public function delegatedTo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'delegated_to_user_id');
    }

    public function scores(): HasMany
    {
        return $this->hasMany(EvaluationScore::class);
    }
}
