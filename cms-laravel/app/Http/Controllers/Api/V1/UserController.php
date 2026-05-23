<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::with(['role']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('role_id')) {
            $query->where('role_id', $request->role_id);
        }

        if ($request->has('search')) {
            $query->where('username', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
        }

        $users = $query->orderBy('created_at', 'desc')
                       ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => [
                'data' => $users->items(),
                'total' => $users->total(),
                'page' => $users->currentPage(),
                'limit' => $users->perPage(),
                'hasMore' => $users->hasMorePages(),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'username' => 'required|string|max:191|unique:users,username',
            'email' => 'required|string|email|max:191|unique:users,email',
            'password' => 'required|string|min:8',
            'role_id' => 'required|exists:roles,id',
            'avatar' => 'nullable|string|max:191',
        ]);

        $user = User::create([
            'id' => (string) Str::uuid(),
            'username' => $validated['username'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role_id' => $validated['role_id'],
            'avatar' => $validated['avatar'] ?? null,
            'status' => 'ACTIVE',
        ]);

        return response()->json(['data' => $user->load('role')], 201);
    }

    public function update(string $id, Request $request): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $validated = $request->validate([
            'username' => 'sometimes|string|max:191|unique:users,username,' . $id,
            'email' => 'sometimes|string|email|max:191|unique:users,email,' . $id,
            'role_id' => 'sometimes|exists:roles,id',
            'avatar' => 'nullable|string|max:191',
            'status' => 'sometimes|in:ACTIVE,SUSPENDED',
        ]);

        $user->update(array_filter($validated, function ($value) {
            return $value !== null;
        }));

        return response()->json(['data' => $user->load('role')]);
    }

    public function destroy(string $id): JsonResponse
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted']);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'username' => 'sometimes|string|max:191|unique:users,username,' . $user->id,
            'email' => 'sometimes|string|email|max:191|unique:users,email,' . $user->id,
            'avatar' => 'nullable|string|max:191',
        ]);

        $user->update(array_filter($validated, function ($value) {
            return $value !== null;
        }));

        return response()->json(['data' => $user->load('role')]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'current_password' => 'required|string',
            'new_password' => 'required|string|min:8',
        ]);

        if (!Hash::check($validated['current_password'], $user->password)) {
            return response()->json(['message' => 'Current password is incorrect'], 422);
        }

        $user->update([
            'password' => Hash::make($validated['new_password']),
        ]);

        return response()->json(['message' => 'Password updated successfully']);
    }
}
