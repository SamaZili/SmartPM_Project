<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'status',
        'type',
        'complexity',
        'size',
        'transactions',
        'entities',
        'team_exp',
        'manager_exp',
        'priority',
        'estimated_hours',
        'project_id',
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}