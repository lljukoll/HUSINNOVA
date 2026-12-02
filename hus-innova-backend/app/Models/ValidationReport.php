<?php

namespace App\Models;

use App\Enums\TrafficLight;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ValidationReport extends Model
{
    protected $fillable = [
        'project_id', 'traffic_light', 'final_report_file_path',
        'final_report_original_name', 'final_report_page_count',
        'summary', 'submitted_by_user_id', 'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'traffic_light' => TrafficLight::class,
            'submitted_at' => 'datetime',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function submittedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by_user_id');
    }

    public function indicators(): HasMany
    {
        return $this->hasMany(ValidationIndicator::class);
    }
}
