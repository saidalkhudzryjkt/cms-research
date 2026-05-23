<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class TagController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Tag::withCount('articles');

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        $tags = $query->orderBy('name', 'asc')
                    ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => [
                'data' => $tags->items(),
                'total' => $tags->total(),
                'page' => $tags->currentPage(),
                'limit' => $tags->perPage(),
                'hasMore' => $tags->hasMorePages(),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:191|unique:tags,name',
            'slug' => 'required|string|max:191|unique:tags,slug',
        ]);

        $tag = Tag::create([
            'id' => (string) Str::uuid(),
            'name' => $validated['name'],
            'slug' => $validated['slug'],
        ]);

        return response()->json(['data' => $tag], 201);
    }

    public function update(string $id, Request $request): JsonResponse
    {
        $tag = Tag::find($id);

        if (!$tag) {
            return response()->json(['message' => 'Tag not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:191|unique:tags,name,' . $id,
            'slug' => 'sometimes|string|max:191|unique:tags,slug,' . $id,
        ]);

        $tag->update(array_filter($validated, function ($value) {
            return $value !== null;
        }));

        return response()->json(['data' => $tag]);
    }

    public function destroy(string $id): JsonResponse
    {
        $tag = Tag::find($id);

        if (!$tag) {
            return response()->json(['message' => 'Tag not found'], 404);
        }

        $tag->delete();

        return response()->json(['message' => 'Tag deleted']);
    }
}
