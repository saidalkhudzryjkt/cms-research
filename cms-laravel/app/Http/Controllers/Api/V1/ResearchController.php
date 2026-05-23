<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ResearchController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(['data' => []]);
    }

    public function show(string $slug): JsonResponse
    {
        return response()->json(['data' => ['slug' => $slug]]);
    }

    public function store(Request $request): JsonResponse
    {
        return response()->json(['data' => $request->all()]);
    }

    public function update(string $id, Request $request): JsonResponse
    {
        return response()->json(['data' => array_merge(['id' => $id], $request->all())]);
    }

    public function destroy(string $id): JsonResponse
    {
        return response()->json(['message' => 'deleted', 'id' => $id]);
    }
}
