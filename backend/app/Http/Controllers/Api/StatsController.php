<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class StatsController extends Controller
{
    /**
     * Statistiques globales pour le tableau de bord (tous les projets de l'utilisateur)
     */
    public function getDashboardStats(Request $request): JsonResponse
    {
        $userId = Auth::id();

        $totalProjects = Project::where('user_id', $userId)->count();

        $taskQuery = Task::whereHas('project', function ($query) use ($userId) {
            $query->where('user_id', $userId);
        });

        $totalTasks = (clone $taskQuery)->count();

        $tasksByStatus = (clone $taskQuery)
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        $totalEstimatedHours = (clone $taskQuery)->sum('estimated_hours');

        $chartData = [
            [
                'name' => 'À faire',
                'key' => 'todo',
                'value' => $tasksByStatus['todo'] ?? 0,
                'color' => '#94a3b8',
            ],
            [
                'name' => 'En cours',
                'key' => 'in_progress',
                'value' => $tasksByStatus['in_progress'] ?? 0,
                'color' => '#6366f1',
            ],
            [
                'name' => 'Terminées',
                'key' => 'done',
                'value' => $tasksByStatus['done'] ?? 0,
                'color' => '#10b981',
            ],
        ];

        return response()->json([
            'summary' => [
                'total_projects' => $totalProjects,
                'total_tasks' => $totalTasks,
                'total_estimated_hours' => round($totalEstimatedHours, 1),
            ],
            'tasks_by_status' => $chartData,
        ]);
    }

    /**
     * Statistiques détaillées pour un projet spécifique
     */
    public function projectStats(Project $project): JsonResponse
    {
        $tasks = $project->tasks;

        return response()->json([
            'total_tasks' => $tasks->count(),
            'by_status' => [
                'todo' => $tasks->where('status', 'todo')->count(),
                'in_progress' => $tasks->where('status', 'in_progress')->count(),
                'done' => $tasks->where('status', 'done')->count(),
            ],
            'by_complexity' => $tasks->groupBy('complexity')->map->count(),
            'total_estimated_hours' => round($tasks->sum('estimated_hours'), 1),
            'avg_effort' => $tasks->count() ? round($tasks->avg('estimated_hours'), 1) : 0,
        ]);
    }
}