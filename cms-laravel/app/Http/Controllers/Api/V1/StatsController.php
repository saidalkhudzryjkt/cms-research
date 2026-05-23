<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class StatsController extends Controller
{
    public function dashboard(): JsonResponse
    {
        return response()->json(['data' => []]);
    }

    public function detailed(): JsonResponse
    {
        return response()->json(['data' => []]);
    }
}
