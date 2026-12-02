<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ExpectedImpact extends Model
{
    public $timestamps = false;
    protected $fillable = ['name', 'slug'];
}
