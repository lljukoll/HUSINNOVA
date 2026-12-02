<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChecklistAdjustmentLog extends Model
{
    protected $fillable = ['checklist_id', 'returned_by_user_id', 'reason', 'returned_at', 'resubmitted_at'];

    protected $casts = ['returned_at' => 'datetime', 'resubmitted_at' => 'datetime'];

    public function checklist(): BelongsTo
    {
        return $this->belongsTo(Checklist::class);
    }

    public function returnedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'returned_by_user_id');
    }
}
