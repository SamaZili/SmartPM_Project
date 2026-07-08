<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProjectController extends Controller
{
    // Liste tous les projets de l'utilisateur connecté
    public function index(): JsonResponse
    {
        $projects = auth()->user()->projects()->with('tasks')->get();
        return response()->json($projects);
    }

    // Crée un nouveau projet
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'status' => 'required|in:en_cours,termine',
        ]);

        $project = auth()->user()->projects()->create($request->all());

        return response()->json([
            'message' => 'Project created successfully',
            'project' => $project,
        ], 201);
    }

    // Affiche un projet spécifique
    public function show(Project $project): JsonResponse
    {
        // Vérifier que le projet appartient à l'utilisateur connecté
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $project->load('tasks.estimations');
        return response()->json($project);
    }

    // Met à jour un projet
    public function update(Request $request, Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $request->validate([
            'name' => 'sometimes|required|string|max:100',
            'description' => 'nullable|string',
            'status' => 'sometimes|required|in:en_cours,termine',
        ]);

        $project->update($request->all());

        return response()->json([
            'message' => 'Project updated successfully',
            'project' => $project,
        ]);
    }

    // Supprime un projet
    public function destroy(Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $project->delete();

        return response()->json([
            'message' => 'Project deleted successfully',
        ]);
    }
}