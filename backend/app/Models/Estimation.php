<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Estimation extends Model
{
    use HasFactory;

    protected $fillable = [
        'task_id',
        'predicted_effort',
        'confidence_score',
    ];

    // Relation : Une estimation appartient à une tâche
    public function task()
    {
        return $this->belongsTo(Task::class);
    }
}