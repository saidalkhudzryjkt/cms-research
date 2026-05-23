<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class SessionController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => []]);
    }

    public function revoke(string $id): JsonResponse
    {
        return response()->json(['message' => 'revoked', 'id' => $id]);
    }
}
