<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use App\Repositories\ProjectRepository;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class ProjectController extends Controller
{
    protected $projectRepository;

    public function __construct(ProjectRepository $projectRepository)
    {
        $this->projectRepository = $projectRepository;
    }

    public function index(Request $request): JsonResponse
    {
        $projects = $this->projectRepository->getByUser($request->user());
        
        return response()->json(['data' => $projects]);
    }

    public function show(Project $project): JsonResponse
    {
        return response()->json(['data' => $project->load('tasks')]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:en_cours,termine',
        ]);

        $project = $this->projectRepository->create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? null,
            'status' => $validated['status'] ?? 'en_cours',
            'user_id' => $request->user()->id,
        ]);

        return response()->json([
            'data' => $project,
            'message' => 'Projet créé avec succès',
        ], 201);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'nullable|in:en_cours,termine',
        ]);

        $this->projectRepository->update($project, $validated);

        return response()->json([
            'data' => $project->fresh(),
            'message' => 'Projet mis à jour avec succès',
        ]);
    }

    public function destroy(Project $project): JsonResponse
    {
        $this->projectRepository->delete($project);

        return response()->json(['message' => 'Projet supprimé avec succès']);
    }
}