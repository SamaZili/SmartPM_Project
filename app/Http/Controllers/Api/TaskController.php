<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TaskController extends Controller
{
    // Liste toutes les tâches d'un projet
    public function index(Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $tasks = $project->tasks()->with('estimations')->get();
        return response()->json($tasks);
    }

    // Crée une nouvelle tâche
    public function store(Request $request, Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $request->validate([
            'name' => 'required|string|max:100',
            'description' => 'nullable|string',
            'type' => 'nullable|string|max:50',
            'complexity' => 'nullable|string|max:50',
            'size' => 'nullable|integer',
            'status' => 'required|in:a_faire,en_cours,terminee',
            'transactions' => 'nullable|integer',
            'entities' => 'nullable|integer',
            'team_exp' => 'nullable|integer|min:1|max:10',
            'manager_exp' => 'nullable|integer|min:1|max:10',
        ]);

        $task = $project->tasks()->create($request->all());

        return response()->json([
            'message' => 'Task created successfully',
            'task' => $task,
        ], 201);
    }

    // Affiche une tâche spécifique
    public function show(Project $project, Task $task): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $task->load('estimations');
        return response()->json($task);
    }

    // Met à jour une tâche
    public function update(Request $request, Project $project, Task $task): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $request->validate([
            'name' => 'sometimes|required|string|max:100',
            'description' => 'nullable|string',
            'type' => 'nullable|string|max:50',
            'complexity' => 'nullable|string|max:50',
            'size' => 'nullable|integer',
            'status' => 'sometimes|required|in:a_faire,en_cours,terminee',
            'transactions' => 'nullable|integer',
            'entities' => 'nullable|integer',
            'team_exp' => 'nullable|integer|min:1|max:10',
            'manager_exp' => 'nullable|integer|min:1|max:10',
        ]);

        $task->update($request->all());

        return response()->json([
            'message' => 'Task updated successfully',
            'task' => $task,
        ]);
    }

    // Supprime une tâche
    public function destroy(Project $project, Task $task): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        
        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully',
        ]);
    }
}