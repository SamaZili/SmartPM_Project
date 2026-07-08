<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'name',
        'description',
        'type',
        'complexity',
        'size',
        'status',
        'transactions',
        'entities',
        'team_exp',
        'manager_exp',
    ];

    // Relation : Une tâche appartient à un projet
    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    // Relation : Une tâche a plusieurs estimations
    public function estimations()
    {
        return $this->hasMany(Estimation::class);
    }
}