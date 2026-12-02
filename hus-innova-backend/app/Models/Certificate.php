<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Certificate extends Model
{
    protected $fillable = [
        'project_id', 'user_id', 'certificate_file_path',
        'signed_by_director', 'signed_by_research_subdirector',
        'issued_at', 'sent_at',
    ];

    protected $casts = ['issued_at' => 'datetime', 'sent_at' => 'datetime'];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
