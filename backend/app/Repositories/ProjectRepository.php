<?php

namespace App\Repositories;

use App\Models\Project;
use App\Models\User;

class ProjectRepository
{
    /**
     * Récupérer tous les projets d'un utilisateur
     */
    public function getByUser(User $user)
    {
        return Project::where('user_id', $user->id)
                      ->with('tasks')
                      ->orderBy('created_at', 'desc')
                      ->get();
    }

    /**
     * Créer un projet
     */
    public function create(array $data)
    {
        return Project::create($data);
    }

    /**
     * Mettre à jour un projet
     */
    public function update(Project $project, array $data)
    {
        $project->update($data);
        return $project->fresh();
    }

    /**
     * Supprimer un projet
     */
    public function delete(Project $project)
    {
        return $project->delete();
    }

    /**
     * Trouver un projet par ID
     */
    public function find($id)
    {
        return Project::with('tasks')->findOrFail($id);
    }
}