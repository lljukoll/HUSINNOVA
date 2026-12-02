<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\DataPolicyAccepted;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'institutional_email' => 'required|email|unique:users,institutional_email|max:255',
            'password' => 'required|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',
            'position' => 'nullable|string|max:150',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $user = User::create($validated);

        // Assign default role (general_user)
        $generalRole = DB::table('roles')->where('slug', 'general_user')->first();
        if ($generalRole) {
            DB::table('role_user')->insert([
                'user_id' => $user->id,
                'role_id' => $generalRole->id,
                'created_at' => now(),
            ]);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'message' => 'Usuario registrado exitosamente',
            'user' => $user->load('roles'),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'institutional_email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('institutional_email', $request->institutional_email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'institutional_email' => ['Las credenciales proporcionadas son incorrectas.'],
            ]);
        }

        if (!$user->is_active) {
            throw ValidationException::withMessages([
                'institutional_email' => ['Esta cuenta se encuentra desactivada.'],
            ]);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'message' => 'Inicio de sesión exitoso',
            'user' => $user->load('roles'),
            'token' => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Sesión cerrada exitosamente']);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user()->load('roles', 'department'),
        ]);
    }

    public function acceptDataPolicy(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->data_policy_accepted_at) {
            return response()->json([
                'message' => 'La política ya había sido aceptada.',
                'user'    => $user->load('roles', 'department'),
            ]);
        }

        $user->update(['data_policy_accepted_at' => now()]);

        // Notify admins and innovation professionals
        User::whereHas('roles', fn ($q) => $q->whereIn('slug', ['admin', 'innovation_professional']))
            ->where('id', '!=', $user->id)
            ->each(fn ($u) => $u->notify(new DataPolicyAccepted($user)));

        return response()->json([
            'message' => 'Política de tratamiento de datos aceptada.',
            'user'    => $user->fresh(['roles', 'department']),
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['institutional_email' => 'required|email']);

        $user = User::where('institutional_email', $request->institutional_email)->first();

        // Always respond the same way to avoid email enumeration
        if ($user) {
            // Delete any existing token for this email and create a fresh one
            DB::table('password_reset_tokens')
                ->where('email', $user->institutional_email)
                ->delete();

            $token = Str::random(64);

            DB::table('password_reset_tokens')->insert([
                'email'      => $user->institutional_email,
                'token'      => Hash::make($token),
                'created_at' => now(),
            ]);

            $resetUrl = config('app.frontend_url', 'http://localhost:5173')
                . '/reset-password?token=' . $token
                . '&email=' . urlencode($user->institutional_email);

            Mail::raw(
                "Hola {$user->first_name},\n\n"
                . "Recibimos una solicitud para restablecer tu contraseña en HUS INNOVA.\n\n"
                . "Haz clic en el siguiente enlace (válido por 60 minutos):\n"
                . "{$resetUrl}\n\n"
                . "Si no solicitaste este cambio, ignora este correo.\n\n"
                . "HUS INNOVA - Lab de Soluciones",
                fn ($msg) => $msg
                    ->to($user->institutional_email)
                    ->subject('Restablecer contraseña — HUS INNOVA')
            );
        }

        return response()->json([
            'message' => 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',
        ]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'token'               => 'required|string',
            'institutional_email' => 'required|email',
            'password'            => 'required|string|min:8|confirmed',
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $request->institutional_email)
            ->first();

        if (!$record || !Hash::check($request->token, $record->token)) {
            return response()->json([
                'message' => 'El enlace de restablecimiento es inválido o ha expirado.',
            ], 422);
        }

        // Check expiry (60 minutes)
        if (now()->diffInMinutes($record->created_at) > 60) {
            DB::table('password_reset_tokens')->where('email', $request->institutional_email)->delete();
            return response()->json([
                'message' => 'El enlace ha expirado. Solicita uno nuevo.',
            ], 422);
        }

        $user = User::where('institutional_email', $request->institutional_email)->first();

        if (!$user) {
            return response()->json(['message' => 'Usuario no encontrado.'], 404);
        }

        $user->update(['password' => Hash::make($request->password)]);

        DB::table('password_reset_tokens')->where('email', $request->institutional_email)->delete();

        return response()->json(['message' => 'Contraseña restablecida exitosamente.']);
    }
}
