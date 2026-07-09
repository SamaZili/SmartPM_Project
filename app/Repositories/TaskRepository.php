<?php

namespace App\Repositories;

use App\Models\Task;
use App\Models\Project;
use Illuminate\Support\Collection;

class TaskRepository
{
    /**
     * Récupérer toutes les tâches d'un projet
     */
    public function findByProjectId(int $projectId): Collection
    {
        return Task::where('project_id', $projectId)->get();
    }

    /**
     * Récupérer une tâche par son ID
     */
    public function findById(int $id): ?Task
    {
        return Task::find($id);
    }

    /**
     * Créer une nouvelle tâche dans un projet
     */
    public function create(Project $project, array $data): Task
    {
        return $project->tasks()->create($data);
    }

    /**
     * Mettre à jour une tâche
     */
    public function update(Task $task, array $data): Task
    {
        $task->update($data);
        return $task->fresh();
    }

    /**
     * Supprimer une tâche
     */
    public function delete(Task $task): bool
    {
        return $task->delete();
    }
}