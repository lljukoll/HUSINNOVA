<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChecklistCriterion extends Model
{
    public $timestamps = false;
    protected $table = 'checklist_criteria';
    protected $fillable = ['name', 'slug', 'description', 'sort_order'];
}
