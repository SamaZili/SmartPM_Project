<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Repositories\TaskRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    protected $taskRepository;

    /**
     * Injection du Repository
     */
    public function __construct(TaskRepository $taskRepository)
    {
        $this->taskRepository = $taskRepository;
    }

    /**
     * Afficher la liste des tâches d'un projet
     */
    public function index(Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $tasks = $this->taskRepository->findByProjectId($project->id);

        return response()->json([
            'success' => true,
            'data' => $tasks
        ], 200);
    }

    /**
     * Créer une nouvelle tâche dans un projet
     */
    public function store(Request $request, Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:todo,in_progress,done,cancelled',
            'estimated_hours' => 'nullable|numeric|min:0',
            'actual_hours' => 'nullable|numeric|min:0',
        ]);

        $validated['status'] = $validated['status'] ?? 'todo';

        $task = $this->taskRepository->create($project, $validated);

        return response()->json([
            'success' => true,
            'message' => 'Tâche créée avec succès.',
            'data' => $task
        ], 201);
    }

    /**
     * Afficher les détails d'une tâche
     */
    public function show(Project $project, Task $task): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        if ($task->project_id !== $project->id) {
            return response()->json(['message' => 'Tâche non trouvée dans ce projet.'], 404);
        }

        $task = $this->taskRepository->findById($task->id);

        return response()->json([
            'success' => true,
            'data' => $task
        ], 200);
    }

    /**
     * Mettre à jour une tâche
     */
    public function update(Request $request, Project $project, Task $task): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        if ($task->project_id !== $project->id) {
            return response()->json(['message' => 'Tâche non trouvée dans ce projet.'], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:todo,in_progress,done,cancelled',
            'estimated_hours' => 'nullable|numeric|min:0',
            'actual_hours' => 'nullable|numeric|min:0',
        ]);

        $task = $this->taskRepository->update($task, $validated);

        return response()->json([
            'success' => true,
            'message' => 'Tâche mise à jour avec succès.',
            'data' => $task
        ], 200);
    }

    /**
     * Supprimer une tâche
     */
    public function destroy(Project $project, Task $task): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        if ($task->project_id !== $project->id) {
            return response()->json(['message' => 'Tâche non trouvée dans ce projet.'], 404);
        }

        $this->taskRepository->delete($task);

        return response()->json([
            'success' => true,
            'message' => 'Tâche supprimée avec succès.'
        ], 200);
    }
}