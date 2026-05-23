<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Portfolio;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PortfolioController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Portfolio::with(['author', 'article']);

        if ($request->has('visibility')) {
            $query->where('visibility', $request->visibility);
        }

        if ($request->has('featured')) {
            $query->where('featured', $request->boolean('featured'));
        }

        if ($request->has('year')) {
            $query->where('year', $request->year);
        }

        if ($request->has('type')) {
            $query->where('type', 'like', '%' . $request->type . '%');
        }

        $portfolios = $query->orderBy('year', 'desc')
            ->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => [
                'data' => $portfolios->items(),
                'total' => $portfolios->total(),
                'page' => $portfolios->currentPage(),
                'limit' => $portfolios->perPage(),
                'hasMore' => $portfolios->hasMorePages(),
            ]
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $portfolio = Portfolio::with(['author', 'article'])
            ->where('slug', $slug)
            ->first();

        if (!$portfolio) {
            return response()->json(['message' => 'Portfolio not found'], 404);
        }

        return response()->json(['data' => $portfolio]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:191',
            'slug' => 'required|string|max:191|unique:portfolios,slug',
            'description' => 'required|string|max:191',
            'cover_image' => 'nullable|string|max:191',
            'type' => 'required|string|max:191',
            'tags' => 'required|array',
            'links' => 'required|array',
            'visibility' => 'required|in:PUBLIC,PRIVATE,public,private',
            'featured' => 'boolean',
            'year' => 'required|integer',
            'author_id' => 'required|exists:users,id',
            'article_id' => 'nullable|exists:articles,id',
        ]);

        $portfolio = Portfolio::create([
            'id' => (string) Str::uuid(),
            'title' => $validated['title'],
            'slug' => $validated['slug'],
            'description' => $validated['description'],
            'cover_image' => $validated['cover_image'] ?? null,
            'type' => $validated['type'],
            'tags' => $validated['tags'],
            'links' => $validated['links'],
            'visibility' => $validated['visibility'],
            'featured' => $validated['featured'] ?? false,
            'year' => $validated['year'],
            'author_id' => $validated['author_id'],
            'article_id' => $validated['article_id'] ?? null,
        ]);

        return response()->json(['data' => $portfolio->load(['author', 'article'])], 201);
    }

    public function update(string $id, Request $request): JsonResponse
    {
        $portfolio = Portfolio::find($id);

        if (!$portfolio) {
            return response()->json(['message' => 'Portfolio not found'], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:191',
            'slug' => 'sometimes|string|max:191|unique:portfolios,slug,' . $id,
            'description' => 'sometimes|string|max:191',
            'cover_image' => 'nullable|string|max:191',
            'type' => 'sometimes|string|max:191',
            'tags' => 'sometimes|array',
            'links' => 'sometimes|array',
            'visibility' => 'sometimes|in:PUBLIC,PRIVATE,public,private',
            'featured' => 'sometimes|boolean',
            'year' => 'sometimes|integer',
            'article_id' => 'nullable|exists:articles,id',
        ]);

        $portfolio->update(array_filter($validated, function ($value) {
            return $value !== null;
        }));

        return response()->json(['data' => $portfolio->load(['author', 'article'])]);
    }

    public function destroy(string $id): JsonResponse
    {
        $portfolio = Portfolio::find($id);

        if (!$portfolio) {
            return response()->json(['message' => 'Portfolio not found'], 404);
        }

        $portfolio->delete();

        return response()->json(['message' => 'Portfolio deleted']);
    }
}
