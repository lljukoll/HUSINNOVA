<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MinimumRequirementCheck extends Model
{
    public $timestamps = false;

    protected $fillable = ['proposal_id', 'criterion_key', 'is_met', 'checked_at', 'checked_by_user_id'];

    protected $casts = ['is_met' => 'boolean', 'checked_at' => 'datetime'];

    public function proposal(): BelongsTo
    {
        return $this->belongsTo(Proposal::class);
    }

    public function checkedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_by_user_id');
    }
}
