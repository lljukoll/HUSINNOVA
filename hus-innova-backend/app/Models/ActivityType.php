<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityType extends Model
{
    public $timestamps = false;
    protected $fillable = ['name', 'slug', 'requires_pilot_fields'];
    protected $casts = ['requires_pilot_fields' => 'boolean'];
}
