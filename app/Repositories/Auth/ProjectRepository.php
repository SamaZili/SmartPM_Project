<?php

namespace App\Repositories;

use App\Models\Project;
use Illuminate\Support\Collection;

class ProjectRepository
{
    /**
     * Récupérer tous les projets d'un utilisateur
     */
    public function findByUserId(int $userId): Collection
    {
        return Project::where('user_id', $userId)->with('tasks')->get();
    }

    /**
     * Récupérer un projet par son ID
     */
    public function findById(int $id): ?Project
    {
        return Project::with('tasks')->find($id);
    }

    /**
     * Créer un nouveau projet
     */
    public function create(array $data): Project
    {
        return Project::create($data);
    }

    /**
     * Mettre à jour un projet
     */
    public function update(Project $project, array $data): Project
    {
        $project->update($data);
        return $project->fresh();
    }

    /**
     * Supprimer un projet
     */
    public function delete(Project $project): bool
    {
        return $project->delete();
    }
}