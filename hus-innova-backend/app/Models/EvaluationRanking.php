<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EvaluationRanking extends Model
{
    protected $fillable = ['year', 'project_id', 'average_score', 'rank_position'];

    protected $casts = ['average_score' => 'decimal:2'];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
