<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\Role;
use App\Models\Session;
use App\Models\User;
use App\Services\JwtService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Cookie;

/**
 * @OA\Info(
 *     title="CMS Laravel API",
 *     version="1.0.0",
 *     description="API documentation for CMS Laravel - Content Management System"
 * )
 */
class AuthController extends Controller
{
    /**
     * @OA\Post(
     *     path="/api/v1/auth/register",
     *     summary="Register a new user",
     *     tags={"Authentication"},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"username","email","password"},
     *             @OA\Property(property="username", type="string", example="john_doe"),
     *             @OA\Property(property="email", type="string", format="email", example="john@example.com"),
     *             @OA\Property(property="password", type="string", format="password", example="password123"),
     *             @OA\Property(property="role_id", type="string", example="uuid")
     *         )
     *     ),
     *     @OA\Response(
     *         response=201,
     *         description="User registered successfully",
     *         @OA\JsonContent(
     *             @OA\Property(property="data", type="object",
     *                 @OA\Property(property="user", type="object")
     *             )
     *         )
     *     )
     * )
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'username' => $data['username'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role_id' => $data['role_id'] ?? Role::where('name', 'editor')->value('id'),
        ]);

        return response()->json(['data' => ['user' => $user]], 201);
    }

    public function login(LoginRequest $request, JwtService $jwtService): JsonResponse
    {
        $credentials = $request->validated();
        $user = User::with('role')->where('email', $credentials['email'])->first();

        if (!$user || !Hash::check($credentials['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $accessToken = $jwtService->createAccessToken($user);
        $refreshToken = $jwtService->createRefreshToken($user);

        Session::create([
            'id' => (string) \Illuminate\Support\Str::uuid(),
            'user_id' => $user->id,
            'refresh_token_hash' => Hash::make($refreshToken),
            'user_agent' => $request->userAgent(),
            'ip_address' => $request->ip(),
            'expires_at' => now()->addDays(7),
        ]);

        Cookie::queue(Cookie::make('cmd_refresh_token', $refreshToken, 7 * 24 * 60, '/api/v1/auth', null, config('session.secure'), true, false, 'lax'));

        return response()->json(['data' => ['user' => [
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'role' => $user->role?->name,
            'avatar' => $user->avatar,
            'createdAt' => $user->created_at?->toISOString(),
        ], 'token' => $accessToken]]);
    }

    public function refresh(Request $request, JwtService $jwtService): JsonResponse
    {
        $refreshToken = $request->cookie('cmd_refresh_token');
        if (!$refreshToken) {
            return response()->json(['message' => 'Missing refresh token'], 401);
        }

        $payload = $jwtService->verifyRefreshToken($refreshToken);
        if (!$payload) {
            return response()->json(['message' => 'Invalid refresh token'], 401);
        }

        $session = Session::where('id', $payload->session_id)->first();
        if (!$session || !Hash::check($refreshToken, $session->refresh_token_hash)) {
            return response()->json(['message' => 'Session invalid'], 401);
        }

        $user = User::find($payload->sub);
        if (!$user) {
            return response()->json(['message' => 'Invalid refresh token'], 401);
        }

        $accessToken = $jwtService->createAccessToken($user);
        $newRefreshToken = $jwtService->createRefreshToken($user);

        $session->update([
            'refresh_token_hash' => Hash::make($newRefreshToken),
            'expires_at' => now()->addDays(7),
        ]);

        Cookie::queue(Cookie::make('cmd_refresh_token', $newRefreshToken, 7 * 24 * 60, '/api/v1/auth', null, config('session.secure'), true, false, 'lax'));

        return response()->json(['data' => ['token' => $accessToken]]);
    }

    public function logout(Request $request): JsonResponse
    {
        $refreshToken = $request->cookie('cmd_refresh_token');
        if ($refreshToken) {
            $payload = app(JwtService::class)->verifyRefreshToken($refreshToken);
            if ($payload) {
                Session::where('id', $payload->session_id)->delete();
            }
        }

        Cookie::queue(Cookie::forget('cmd_refresh_token'));

        return response()->json(['message' => 'logged out']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json(['data' => ['id' => $user->id, 'username' => $user->username, 'email' => $user->email, 'role' => $user->role->name, 'avatar' => $user->avatar, 'createdAt' => $user->created_at->toISOString()]]);
    }
}
