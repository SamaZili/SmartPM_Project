<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\SignupController;
use App\Http\Controllers\Auth\ForgetPasswordController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;

// ============================================
// ROUTES PUBLIQUES (Authentification)
// ============================================
Route::prefix('auth')->group(function () {
    Route::post('/signup', [SignupController::class, 'signup']);
    Route::post('/login', [LoginController::class, 'login']);
    Route::post('/forget-password', [ForgetPasswordController::class, 'sendResetLink']);
});

// ============================================
// ROUTES PROTÉGÉES (Nécessite un token Sanctum)
// ============================================
Route::middleware('auth:sanctum')->group(function () {
    
    // Déconnexion
    Route::post('/logout', [LoginController::class, 'logout']);
    
    // Gestion des projets
    Route::apiResource('projects', ProjectController::class);
    
    // Gestion des tâches
    Route::apiResource('projects.tasks', TaskController::class);
    
    // Estimation IA via FastAPI
    Route::post('projects/{project}/tasks/{task}/estimate', [TaskController::class, 'estimate']);
});