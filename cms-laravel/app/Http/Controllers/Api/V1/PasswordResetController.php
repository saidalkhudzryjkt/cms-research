<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PasswordResetController extends Controller
{
    public function forgot(Request $request): JsonResponse
    {
        return response()->json(['message' => 'token sent']);
    }

    public function reset(Request $request): JsonResponse
    {
        return response()->json(['message' => 'password reset']);
    }

    public function verify(Request $request): JsonResponse
    {
        return response()->json(['data' => ['valid' => true]]);
    }
}
