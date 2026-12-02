<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InstitutionalValueDimension extends Model
{
    public $timestamps = false;
    protected $fillable = ['name', 'slug', 'description', 'sort_order'];
}
