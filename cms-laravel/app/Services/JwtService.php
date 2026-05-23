<?php

namespace App\Services;

use App\Models\User;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class JwtService
{
    public function createAccessToken(User $user): string
    {
        $payload = [
            'sub' => $user->id,
            'email' => $user->email,
            'role' => $user->role->name,
            'iat' => time(),
            'exp' => time() + $this->accessTtlSeconds(),
        ];

        $secret = config('jwt.secret') ?: env('JWT_SECRET');
        $secret = is_string($secret) ? $secret : null;
        if (empty($secret)) {
            throw new \RuntimeException('JWT secret is not configured. Set JWT_SECRET in your .env or config/jwt.php');
        }

        return JWT::encode($payload, $secret, 'HS256');
    }

    public function createRefreshToken(User $user): string
    {
        $payload = [
            'sub' => $user->id,
            'session_id' => (string) \Illuminate\Support\Str::uuid(),
            'iat' => time(),
            'exp' => time() + $this->refreshTtlSeconds(),
        ];

        $secret = config('jwt.secret') ?: env('JWT_SECRET');
        $secret = is_string($secret) ? $secret : null;
        if (empty($secret)) {
            throw new \RuntimeException('JWT secret is not configured. Set JWT_SECRET in your .env or config/jwt.php');
        }

        return JWT::encode($payload, $secret, 'HS256');
    }

    public function verifyRefreshToken(string $token): ?\stdClass
    {
        try {
            $secret = config('jwt.secret') ?: env('JWT_SECRET');
            $secret = is_string($secret) ? $secret : null;
            if (empty($secret)) {
                return null;
            }
            return JWT::decode($token, new Key($secret, 'HS256'));
        } catch (\Throwable) {
            return null;
        }
    }

    protected function accessTtlSeconds(): int
    {
        return intval(config('jwt.ttl', 1440)) * 60; // Convert minutes to seconds
    }

    protected function refreshTtlSeconds(): int
    {
        return intval(config('jwt.refresh_ttl', 20160)) * 60; // Convert minutes to seconds
    }
}
