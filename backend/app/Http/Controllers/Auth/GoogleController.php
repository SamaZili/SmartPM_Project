<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleController extends Controller
{
    /**
     * Rediriger vers Google
     */
    public function redirectToGoogle()
    {
        try {
            return Socialite::driver('google')->redirect();
        } catch (\Exception $e) {
            \Log::error('Erreur Google OAuth: ' . $e->getMessage());
            return redirect('/login')->with('error', 'Erreur de connexion Google');
        }
    }

    /**
     * Callback de Google
     */
    public function handleGoogleCallback()
    {
        try {
            $googleUser = Socialite::driver('google')->user();
            
            // Trouver ou créer l'utilisateur
            $user = User::where('email', $googleUser->getEmail())->first();
            
            if (!$user) {
                $user = User::create([
                    'name' => $googleUser->getName(),
                    'email' => $googleUser->getEmail(),
                    'password' => bcrypt(Str::random(24)),
                    'email_verified_at' => now(),
                    'google_id' => $googleUser->getId(),
                ]);
            } else {
                $user->update([
                    'google_id' => $googleUser->getId()
                ]);
            }
            
            Auth::login($user, true);
            
            // Créer un token Sanctum
            $token = $user->createToken('SmartPM')->plainTextToken;
            
            $userData = json_encode([
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ]);
            
            // Rediriger vers le frontend avec le token
            return redirect('http://localhost:5173/auth/callback?token=' . $token . '&user=' . urlencode($userData));
            
        } catch (\Exception $e) {
            \Log::error('Erreur callback Google: ' . $e->getMessage());
            return redirect('http://localhost:5173/login?error=' . urlencode('Erreur de connexion Google'));
        }
    }
}