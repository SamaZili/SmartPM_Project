<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;

class TaskController extends Controller
{
    public function index(Project $project): JsonResponse
    {
        $tasks = Task::where('project_id', $project->id)
                     ->orderBy('created_at', 'desc')
                     ->get();

        return response()->json(['data' => $tasks]);
    }

    public function show(Task $task): JsonResponse
    {
        return response()->json(['data' => $task]);
    }

    public function store(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'nullable|string|max:255',
            'complexity' => 'nullable|string|max:255',
            'size' => 'nullable|string|max:255',
            'status' => 'nullable|in:todo,in_progress,done',
            'transactions' => 'nullable|integer|min:0',
            'entities' => 'nullable|integer|min:0',
            'team_exp' => 'nullable|string|max:255',
            'manager_exp' => 'nullable|string|max:255',
        ]);

        $task = Task::create([
            'title' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'type' => $validated['type'] ?? null,
            'complexity' => $validated['complexity'] ?? null,
            'size' => $validated['size'] ?? null,
            'status' => $validated['status'] ?? 'todo',
            'transactions' => $validated['transactions'] ?? 0,
            'entities' => $validated['entities'] ?? 0,
            'team_exp' => $validated['team_exp'] ?? 'Moyenne',
            'manager_exp' => $validated['manager_exp'] ?? 'Moyenne',
            'project_id' => $project->id,
        ]);

        return response()->json([
            'data' => $task,
            'message' => 'Tâche créée avec succès',
        ], 201);
    }

    public function update(Request $request, Task $task): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'nullable|string|max:255',
            'complexity' => 'nullable|string|max:255',
            'size' => 'nullable|string|max:255',
            'status' => 'nullable|in:todo,in_progress,done',
            'transactions' => 'nullable|integer|min:0',
            'entities' => 'nullable|integer|min:0',
            'team_exp' => 'nullable|string|max:255',
            'manager_exp' => 'nullable|string|max:255',
        ]);

        if (isset($validated['name'])) {
            $validated['title'] = $validated['name'];
            unset($validated['name']);
        }

        $task->update($validated);

        return response()->json([
            'data' => $task->fresh(),
            'message' => 'Tâche mise à jour avec succès',
        ]);
    }

    public function destroy(Task $task): JsonResponse
    {
        $task->delete();
        return response()->json(['message' => 'Tâche supprimée avec succès']);
    }

    /**
     * Estimation IA en appelant le modèle Python FastAPI
     */
    public function estimate(Project $project, Task $task): JsonResponse
    {
        try {
            $teamExpMap = ['Faible' => 1, 'Moyenne' => 3, 'Élevée' => 5];
            $managerExpMap = ['Faible' => 2, 'Moyenne' => 4, 'Élevée' => 6];
            $sizeLengthMap = ['Petite' => 3, 'Moyenne' => 6, 'Grande' => 12];

            $teamExp = $teamExpMap[$task->team_exp] ?? 3;
            $managerExp = $managerExpMap[$task->manager_exp] ?? 4;
            $length = $sizeLengthMap[$task->size] ?? 6;

            $pointsNonAdjust = max(50, ($task->transactions + $task->entities) * 2);
            $adjustment = 35;
            $pointsAjust = $pointsNonAdjust;

            $payload = [
                'TeamExp' => $teamExp,
                'ManagerExp' => $managerExp,
                'Transactions' => $task->transactions ?? 0,
                'Entities' => $task->entities ?? 0,
                'Length' => $length,
                'PointsNonAdjust' => $pointsNonAdjust,
                'Adjustment' => $adjustment,
                'PointsAjust' => $pointsAjust,
            ];

            $response = Http::timeout(10)->post('http://127.0.0.1:8001/predict', $payload);

            if ($response->successful()) {
                $data = $response->json();

                try {
                    $task->update(['estimated_hours' => $data['predicted_effort_hours']]);
                } catch (\Exception $e) {
                    // Ignorer si la colonne n'existe pas encore
                }

                return response()->json([
                    'estimation' => [
                        'predicted_effort' => $data['predicted_effort_hours'],
                        'confidence' => 0.85,
                        'task_id' => $task->id,
                        'task_name' => $task->title,
                    ],
                    'message' => 'Estimation IA (Random Forest) réussie',
                ]);
            }

            throw new \Exception("L'API Python a retourné une erreur : " . $response->body());

        } catch (\Exception $e) {
            $baseHours = 5;
            if ($task->complexity === 'Haute') $baseHours += 15;
            elseif ($task->complexity === 'Moyenne') $baseHours += 10;
            if ($task->size === 'Grande') $baseHours += 20;
            elseif ($task->size === 'Moyenne') $baseHours += 10;
            $baseHours += ($task->transactions ?? 0) * 0.5;
            $baseHours += ($task->entities ?? 0) * 0.3;
            if ($task->team_exp === 'Élevée') $baseHours -= 5;
            if ($task->manager_exp === 'Élevée') $baseHours -= 3;
            $baseHours = max(1, $baseHours);

            return response()->json([
                'estimation' => [
                    'predicted_effort' => round($baseHours, 1),
                    'confidence' => 0.50,
                    'task_id' => $task->id,
                    'task_name' => $task->title,
                    'warning' => 'Modèle IA indisponible, estimation de secours utilisée.'
                ],
                'message' => 'Estimation de secours (IA indisponible)',
            ]);
        }
    }
}