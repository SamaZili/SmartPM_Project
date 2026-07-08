<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Repositories\ProjectRepository;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    protected $projectRepository;

    /**
     * Injection du Repository
     */
    public function __construct(ProjectRepository $projectRepository)
    {
        $this->projectRepository = $projectRepository;
    }

    /**
     * Afficher la liste des projets de l'utilisateur connecté
     */
    public function index(): JsonResponse
    {
        $projects = $this->projectRepository->findByUserId(auth()->id());

        return response()->json([
            'success' => true,
            'data' => $projects
        ], 200);
    }

    /**
     * Créer un nouveau projet
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => 'nullable|in:pending,in_progress,completed,cancelled',
        ]);

        $validated['user_id'] = auth()->id();
        $validated['status'] = $validated['status'] ?? 'pending';

        $project = $this->projectRepository->create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Projet créé avec succès.',
            'data' => $project
        ], 201);
    }

    /**
     * Afficher les détails d'un projet
     */
    public function show(Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $project = $this->projectRepository->findById($project->id);

        return response()->json([
            'success' => true,
            'data' => $project
        ], 200);
    }

    /**
     * Mettre à jour un projet
     */
    public function update(Request $request, Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => 'nullable|in:pending,in_progress,completed,cancelled',
        ]);

        $project = $this->projectRepository->update($project, $validated);

        return response()->json([
            'success' => true,
            'message' => 'Projet mis à jour avec succès.',
            'data' => $project
        ], 200);
    }

    /**
     * Supprimer un projet
     */
    public function destroy(Project $project): JsonResponse
    {
        if ($project->user_id !== auth()->id()) {
            return response()->json(['message' => 'Non autorisé.'], 403);
        }

        $this->projectRepository->delete($project);

        return response()->json([
            'success' => true,
            'message' => 'Projet supprimé avec succès.'
        ], 200);
    }
}