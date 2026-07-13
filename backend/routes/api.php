<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\SignupController;
use App\Http\Controllers\Auth\ForgetPasswordController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\StatsController; // <-- Ajoute ce use en haut du fichier


// Routes d'authentification (email/password)
Route::prefix('auth')->group(function () {
    Route::post('/signup', [SignupController::class, 'signup']);
    Route::post('/login', [LoginController::class, 'login']);
    Route::post('/forget-password', [ForgetPasswordController::class, 'sendResetLink']);
});

// Routes protégées
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [LoginController::class, 'logout']);
    Route::get('/projects/{project}/stats', [App\Http\Controllers\Api\StatsController::class, 'projectStats']);
    Route::apiResource('projects', ProjectController::class);
    Route::apiResource('projects.tasks', TaskController::class)->shallow();
    Route::post('projects/{project}/tasks/{task}/estimate', [TaskController::class, 'estimate']);
    Route::get('/stats/dashboard', [StatsController::class, 'getDashboardStats']);
});