<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use App\Models\Estimation;
use App\Repositories\TaskRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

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

    /**
     * Estimer l'effort d'une tâche via l'API FastAPI
     */
    public function estimate(Project $project, Task $task): JsonResponse
    {
        // 1. Vérifier l'autorisation
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        // 2. Vérifier que la tâche appartient au projet
        if ($task->project_id !== $project->id) {
            return response()->json(['message' => 'Tâche non trouvée dans ce projet.'], 404);
        }

        try {
            // 3. Appeler l'API FastAPI avec les 8 features
            // Note: On utilise des valeurs par défaut car les colonnes spécifiques
            // au dataset Desharnais n'existent pas encore dans la table tasks
            $response = Http::timeout(10)->post('http://localhost:8000/predict', [
                'TeamExp' => 2,
                'ManagerExp' => 3,
                'Transactions' => 250,
                'Entities' => 120,
                'Length' => 12,
                'PointsNonAdjust' => 305,
                'Adjustment' => 34,
                'PointsAjust' => 302,
            ]);

            // 4. Vérifier la réponse
            if ($response->successful()) {
                $data = $response->json();
                
                // 5. Sauvegarder l'estimation en base de données
                $estimation = Estimation::create([
                    'task_id' => $task->id,
                    'predicted_effort' => $data['predicted_effort_hours'],
                    'confidence_score' => 0.85,
                    'model_used' => $data['model_used'],
                ]);

                return response()->json([
                    'success' => true,
                    'message' => 'Estimation réussie.',
                    'estimation' => $estimation,
                    'model_used' => $data['model_used'],
                ], 200);
            }

            return response()->json([
                'success' => false,
                'message' => 'Erreur API IA',
                'details' => $response->body()
            ], 500);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Service IA indisponible',
                'error' => $e->getMessage()
            ], 503);
        }
    }
}