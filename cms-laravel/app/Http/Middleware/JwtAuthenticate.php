<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use App\Models\User;

class JwtAuthenticate
{
    public function handle(Request $request, Closure $next)
    {
        $header = $request->header('Authorization');

        if (!$header || !str_starts_with($header, 'Bearer ')) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $token = substr($header, 7);

        try {
            $secret = config('jwt.secret') ?: env('JWT_SECRET');
            $secret = is_string($secret) ? $secret : null;
            if (empty($secret)) {
                return response()->json(['message' => 'Unauthorized'], 401);
            }

            $payload = JWT::decode($token, new Key($secret, 'HS256'));
        } catch (\Throwable $exception) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $user = User::find($payload->sub);
        if (!$user) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        $request->setUserResolver(fn() => $user);

        return $next($request);
    }
}
