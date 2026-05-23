<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Category::withCount('articles');

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('description', 'like', '%' . $request->search . '%');
        }

        $categories = $query->orderBy('name', 'asc')
                           ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => [
                'data' => $categories->items(),
                'total' => $categories->total(),
                'page' => $categories->currentPage(),
                'limit' => $categories->perPage(),
                'hasMore' => $categories->hasMorePages(),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:191',
            'slug' => 'required|string|max:191|unique:categories,slug',
            'description' => 'nullable|string|max:191',
        ]);

        $category = Category::create([
            'id' => (string) Str::uuid(),
            'name' => $validated['name'],
            'slug' => $validated['slug'],
            'description' => $validated['description'] ?? null,
        ]);

        return response()->json(['data' => $category], 201);
    }

    public function update(string $id, Request $request): JsonResponse
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json(['message' => 'Category not found'], 404);
        }

        $validated = $request->validate([
            'name' => 'sometimes|string|max:191',
            'slug' => 'sometimes|string|max:191|unique:categories,slug,' . $id,
            'description' => 'nullable|string|max:191',
        ]);

        $category->update(array_filter($validated, function ($value) {
            return $value !== null;
        }));

        return response()->json(['data' => $category]);
    }

    public function destroy(string $id): JsonResponse
    {
        $category = Category::find($id);

        if (!$category) {
            return response()->json(['message' => 'Category not found'], 404);
        }

        $category->delete();

        return response()->json(['message' => 'Category deleted']);
    }
}
