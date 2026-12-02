<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RequiredResourceType extends Model
{
    public $timestamps = false;
    protected $fillable = ['name', 'slug'];
}
