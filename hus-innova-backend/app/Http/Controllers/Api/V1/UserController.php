<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\HospitalProcess;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /* ---------------------------------------------------------------
     * Admin: list all users
     * --------------------------------------------------------------- */
    public function index(Request $request): JsonResponse
    {
        $this->requireAdmin($request);

        $query = User::with(['roles', 'department', 'hospitalProcess'])
            ->withTrashed()
            ->orderBy('first_name');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('institutional_email', 'like', "%{$search}%")
                  ->orWhere('position', 'like', "%{$search}%");
            });
        }

        $users = $query->paginate($request->input('per_page', 50));

        return response()->json([
            'data' => $users->map(fn ($u) => $this->formatUser($u)),
            'total' => $users->total(),
        ]);
    }

    /* ---------------------------------------------------------------
     * Admin: create user
     * --------------------------------------------------------------- */
    public function store(Request $request): JsonResponse
    {
        $this->requireAdmin($request);

        $validated = $request->validate([
            'first_name'          => 'required|string|max:100',
            'last_name'           => 'required|string|max:100',
            'institutional_email' => 'required|email|unique:users,institutional_email|max:255',
            'password'            => 'required|string|min:8',
            'phone'                => 'nullable|string|max:20',
            'position'             => 'nullable|string|max:150',
            'department_id'        => 'nullable|exists:departments,id',
            'hospital_process_id'  => 'nullable|exists:hospital_processes,id',
            'role_slugs'           => 'nullable|array',
            'role_slugs.*'         => 'string|exists:roles,slug',
        ]);

        $user = User::create([
            'first_name'           => $validated['first_name'],
            'last_name'            => $validated['last_name'],
            'institutional_email'  => $validated['institutional_email'],
            'password'             => Hash::make($validated['password']),
            'phone'                => $validated['phone'] ?? null,
            'position'             => $validated['position'] ?? null,
            'department_id'        => $validated['department_id'] ?? null,
            'hospital_process_id'  => $validated['hospital_process_id'] ?? null,
            'is_active'            => true,
        ]);

        $slugs = $validated['role_slugs'] ?? ['general_user'];
        $roleIds = Role::whereIn('slug', $slugs)->pluck('id');
        $user->roles()->sync($roleIds);

        return response()->json([
            'message' => 'Usuario creado exitosamente.',
            'data'    => $this->formatUser($user->load('roles', 'department', 'hospitalProcess')),
        ], 201);
    }

    /* ---------------------------------------------------------------
     * Admin: update any user (profile fields + roles + active)
     * --------------------------------------------------------------- */
    public function update(Request $request, User $user): JsonResponse
    {
        $this->requireAdmin($request);

        $validated = $request->validate([
            'first_name'    => 'sometimes|string|max:100',
            'last_name'     => 'sometimes|string|max:100',
            'phone'               => 'nullable|string|max:20',
            'position'            => 'nullable|string|max:150',
            'department_id'       => 'nullable|exists:departments,id',
            'hospital_process_id' => 'nullable|exists:hospital_processes,id',
            'is_active'           => 'sometimes|boolean',
            'role_slugs'          => 'sometimes|array',
            'role_slugs.*'        => 'string|exists:roles,slug',
        ]);

        $user->fill(collect($validated)->except('role_slugs')->toArray());
        $user->save();

        if (isset($validated['role_slugs'])) {
            $roleIds = Role::whereIn('slug', $validated['role_slugs'])->pluck('id');
            $user->roles()->sync($roleIds);
        }

        return response()->json([
            'message' => 'Usuario actualizado.',
            'data'    => $this->formatUser($user->fresh(['roles', 'department', 'hospitalProcess'])),
        ]);
    }

    /* ---------------------------------------------------------------
     * Any user: update own profile
     * --------------------------------------------------------------- */
    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'first_name'    => 'required|string|max:100',
            'last_name'     => 'required|string|max:100',
            'phone'         => 'nullable|string|max:20',
            'position'      => 'nullable|string|max:150',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $user->fill($validated)->save();

        return response()->json([
            'message' => 'Perfil actualizado exitosamente.',
            'user'    => $user->fresh(['roles', 'department']),
        ]);
    }

    /* ---------------------------------------------------------------
     * Any user: upload own avatar
     * --------------------------------------------------------------- */
    public function uploadAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        $request->validate([
            'avatar' => 'required|image|mimes:jpg,jpeg,png,webp|max:3072',
        ]);

        if ($user->avatar_path && Storage::disk('public')->exists($user->avatar_path)) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        $path = $request->file('avatar')->store("avatars/{$user->id}", 'public');
        $user->update(['avatar_path' => $path]);

        return response()->json([
            'message' => 'Foto de perfil actualizada.',
            'user'    => $user->fresh(['roles', 'department']),
        ]);
    }

    /* ---------------------------------------------------------------
     * Any user: remove own avatar
     * --------------------------------------------------------------- */
    public function deleteAvatar(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->avatar_path && Storage::disk('public')->exists($user->avatar_path)) {
            Storage::disk('public')->delete($user->avatar_path);
        }

        $user->update(['avatar_path' => null]);

        return response()->json([
            'message' => 'Foto de perfil eliminada.',
            'user'    => $user->fresh(['roles', 'department']),
        ]);
    }

    /* ---------------------------------------------------------------
     * Any user: change own password
     * --------------------------------------------------------------- */
    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $request->validate([
            'current_password' => 'required|string',
            'password'         => 'required|string|min:8|confirmed',
        ]);

        if (!Hash::check($request->input('current_password'), $user->password)) {
            return response()->json(['message' => 'La contraseña actual es incorrecta.'], 422);
        }

        $user->update(['password' => Hash::make($request->input('password'))]);

        return response()->json(['message' => 'Contraseña actualizada exitosamente.']);
    }

    /* ---------------------------------------------------------------
     * Admin: get all roles (for selects)
     * --------------------------------------------------------------- */
    public function roles(Request $request): JsonResponse
    {
        $this->requireAdmin($request);

        $roles = Role::orderBy('name')->get(['id', 'name', 'slug', 'description']);

        return response()->json(['data' => $roles]);
    }

    /* ---------------------------------------------------------------
     * Admin: get hospital processes (for user process selector)
     * --------------------------------------------------------------- */
    public function processes(Request $request): JsonResponse
    {
        $this->requireAdmin($request);

        $processes = HospitalProcess::orderBy('name')->get(['id', 'name']);

        return response()->json(['data' => $processes]);
    }

    /* ---------------------------------------------------------------
     * Helpers
     * --------------------------------------------------------------- */
    private function requireAdmin(Request $request): void
    {
        $user = $request->user();
        if (!$user->isAdmin() && !$user->isInnovationProfessional()) {
            abort(403, 'Solo los administradores o profesionales de innovación pueden realizar esta acción.');
        }
    }

    private function formatUser(User $user): array
    {
        return [
            'id'                  => $user->id,
            'full_name'           => $user->full_name,
            'first_name'          => $user->first_name,
            'last_name'           => $user->last_name,
            'institutional_email' => $user->institutional_email,
            'phone'               => $user->phone,
            'position'            => $user->position,
            'avatar_path'         => $user->avatar_path,
            'avatar_url'          => $user->avatar_url,
            'is_active'           => $user->is_active,
            'deleted_at'          => $user->deleted_at?->toISOString(),
            'created_at'          => $user->created_at?->toISOString(),
            'department'          => $user->department ? [
                'id'   => $user->department->id,
                'name' => $user->department->name,
            ] : null,
            'hospital_process'    => $user->hospitalProcess ? [
                'id'   => $user->hospitalProcess->id,
                'name' => $user->hospitalProcess->name,
            ] : null,
            'roles' => $user->roles->map(fn ($r) => [
                'id'   => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
            ])->values(),
        ];
    }
}
