<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\SignupRequest;
use App\Repositories\Auth\UserRepository;
use Illuminate\Http\JsonResponse;

class SignupController extends Controller
{
    protected $userRepository;

    // On injecte le Repository ici
    public function __construct(UserRepository $userRepository)
    {
        $this->userRepository = $userRepository;
    }

    public function signup(SignupRequest $request): JsonResponse
    {
        // La logique métier (création) est déléguée au Repository
        $user = $this->userRepository->create($request->validated());

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Inscription réussie.',
            'user' => $user,
            'token' => $token,
            'token_type' => 'Bearer',
        ], 201);
    }
}