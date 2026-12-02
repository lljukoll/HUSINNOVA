<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Obstacle extends Model
{
    public $timestamps = false;
    protected $fillable = ['name', 'slug', 'requires_justification'];
    protected $casts = ['requires_justification' => 'boolean'];
}
