<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ValidationIndicator extends Model
{
    public $timestamps = false;

    protected $fillable = ['validation_report_id', 'indicator_name', 'pre_value', 'post_value', 'unit', 'sort_order'];

    protected $casts = ['pre_value' => 'decimal:4', 'post_value' => 'decimal:4'];

    public function validationReport(): BelongsTo
    {
        return $this->belongsTo(ValidationReport::class);
    }
}
