<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChecklistItem extends Model
{
    public $timestamps = false;

    protected $fillable = ['checklist_id', 'checklist_criterion_id', 'is_compliant', 'observations'];

    protected $casts = ['is_compliant' => 'boolean'];

    public function checklist(): BelongsTo
    {
        return $this->belongsTo(Checklist::class);
    }

    public function criterion(): BelongsTo
    {
        return $this->belongsTo(ChecklistCriterion::class, 'checklist_criterion_id');
    }
}
