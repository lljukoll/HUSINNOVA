<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EvaluationScore extends Model
{
    public $timestamps = false;

    protected $fillable = ['evaluation_id', 'rubric_criterion_id', 'score', 'comments'];

    protected $casts = ['score' => 'integer'];

    public function evaluation(): BelongsTo
    {
        return $this->belongsTo(Evaluation::class);
    }

    public function rubricCriterion(): BelongsTo
    {
        return $this->belongsTo(EvaluationRubricCriterion::class, 'rubric_criterion_id');
    }
}
