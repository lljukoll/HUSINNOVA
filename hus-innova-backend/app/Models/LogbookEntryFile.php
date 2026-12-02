<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LogbookEntryFile extends Model
{
    public $timestamps = false;

    protected $fillable = ['logbook_entry_id', 'file_path', 'original_name', 'mime_type', 'size_bytes', 'disk', 'created_at'];

    protected $casts = ['size_bytes' => 'integer', 'created_at' => 'datetime'];

    public function logbookEntry(): BelongsTo
    {
        return $this->belongsTo(LogbookEntry::class);
    }
}
