<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EvaluationRubricCriterion extends Model
{
    public $timestamps = false;
    protected $table = 'evaluation_rubric_criteria';
    protected $fillable = ['name', 'slug', 'description', 'score_descriptors', 'proposal_field', 'weight_percent', 'sort_order'];
    protected $casts = [
        'weight_percent'    => 'decimal:2',
        'score_descriptors' => 'array',
    ];
}
