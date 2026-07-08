<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\SignupController;
use App\Http\Controllers\Auth\ForgetPasswordController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;

// Routes Publiques (Authentification)
Route::prefix('auth')->group(function () {
    Route::post('/signup', [SignupController::class, 'signup']);
    Route::post('/login', [LoginController::class, 'login']);
    Route::post('/forget-password', [ForgetPasswordController::class, 'sendResetLink']);
});

// Routes Protégées (Nécessite un token)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [LoginController::class, 'logout']);
    
    Route::apiResource('projects', ProjectController::class);
    Route::apiResource('projects.tasks', TaskController::class);
    
    // Route pour l'IA (à ajouter plus tard)
    // Route::post('projects/{project}/tasks/{task}/estimate', [TaskController::class, 'estimate']);
});