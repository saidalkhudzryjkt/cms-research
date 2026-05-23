<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Article::with(['author', 'category', 'tags']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('visibility')) {
            $query->where('visibility', $request->visibility);
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('search')) {
            $query->where('title', 'like', '%' . $request->search . '%')
                ->orWhere('excerpt', 'like', '%' . $request->search . '%');
        }

        $articles = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => [
                'data' => $articles->items(),
                'total' => $articles->total(),
                'page' => $articles->currentPage(),
                'limit' => $articles->perPage(),
                'hasMore' => $articles->hasMorePages(),
            ]
        ]);
    }

    public function byId(string $id): JsonResponse
    {
        $article = Article::with(['author', 'category', 'tags', 'media'])->find($id);

        if (!$article) {
            return response()->json(['message' => 'Article not found'], 404);
        }

        return response()->json(['data' => $article]);
    }

    public function bySlug(string $slug): JsonResponse
    {
        $article = Article::with(['author', 'category', 'tags', 'media'])
            ->where('slug', $slug)
            ->first();

        if (!$article) {
            return response()->json(['message' => 'Article not found'], 404);
        }

        return response()->json(['data' => $article]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:191',
            'slug' => 'required|string|max:191|unique:articles,slug',
            'excerpt' => 'required|string|max:500',
            'content_json' => 'required_without:blocks|array',
            'blocks' => 'required_without:content_json|array',
            'cover_image' => 'nullable|string|max:191',
            'coverImage' => 'nullable|string|max:191',
            'status' => 'required|in:DRAFT,PUBLISHED,ARCHIVED,draft,published,archived',
            'visibility' => 'required|in:PUBLIC,PRIVATE,public,private',
            'reading_time' => 'required|integer|min:1',
            'readingTime' => 'required|integer|min:1',
            'author_id' => 'sometimes|exists:users,id',
            'category_id' => 'required_without:category|exists:categories,id',
            'category' => 'required_without:category_id|exists:categories,slug',
            'tag_ids' => 'sometimes|array',
            'tag_ids.*' => 'exists:tags,id',
            'tags' => 'sometimes|array',
            'tags.*' => 'string',
        ]);

        $contentJson = $validated['content_json'] ?? $validated['blocks'];
        $categoryId = $validated['category_id'] ?? null;

        if (!$categoryId && isset($validated['category'])) {
            $categoryId = Category::where('slug', $validated['category'])->value('id');
        }

        $article = Article::create([
            'id' => (string) Str::uuid(),
            'title' => $validated['title'],
            'slug' => $validated['slug'],
            'excerpt' => $validated['excerpt'],
            'content_json' => $contentJson,
            'cover_image' => $validated['cover_image'] ?? $validated['coverImage'] ?? null,
            'status' => strtoupper($validated['status']),
            'visibility' => strtoupper($validated['visibility']),
            'reading_time' => $validated['reading_time'] ?? $validated['readingTime'] ?? 1,
            'views' => 0,
            'author_id' => $validated['author_id'] ?? $request->user()->id,
            'category_id' => $categoryId,
            'published_at' => strtoupper($validated['status']) === 'PUBLISHED' ? now() : null,
        ]);

        if (isset($validated['tag_ids']) || isset($validated['tags'])) {
            $article->tags()->sync($this->resolveTagIds($validated));
        }

        return response()->json(['data' => $article->load(['author', 'category', 'tags'])], 201);
    }

    public function update(string $id, Request $request): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json(['message' => 'Article not found'], 404);
        }

        $validated = $request->validate([
            'title' => 'sometimes|string|max:191',
            'slug' => 'sometimes|string|max:191|unique:articles,slug,' . $id,
            'excerpt' => 'sometimes|string|max:500',
            'content_json' => 'sometimes|array',
            'blocks' => 'sometimes|array',
            'cover_image' => 'sometimes|nullable|string|max:191',
            'coverImage' => 'sometimes|nullable|string|max:191',
            'status' => 'sometimes|in:DRAFT,PUBLISHED,ARCHIVED,draft,published,archived',
            'visibility' => 'sometimes|in:PUBLIC,PRIVATE,public,private',
            'reading_time' => 'sometimes|integer|min:1',
            'readingTime' => 'sometimes|integer|min:1',
            'category_id' => 'sometimes|exists:categories,id',
            'category' => 'sometimes|exists:categories,slug',
            'tag_ids' => 'sometimes|array',
            'tag_ids.*' => 'exists:tags,id',
            'tags' => 'sometimes|array',
            'tags.*' => 'string',
        ]);

        $updateData = [];

        if (isset($validated['title'])) {
            $updateData['title'] = $validated['title'];
        }
        if (isset($validated['slug'])) {
            $updateData['slug'] = $validated['slug'];
        }
        if (isset($validated['excerpt'])) {
            $updateData['excerpt'] = $validated['excerpt'];
        }
        if (isset($validated['content_json']) || isset($validated['blocks'])) {
            $updateData['content_json'] = $validated['content_json'] ?? $validated['blocks'];
        }
        if (array_key_exists('cover_image', $validated) || array_key_exists('coverImage', $validated)) {
            $updateData['cover_image'] = $validated['cover_image'] ?? $validated['coverImage'] ?? null;
        }
        if (isset($validated['status'])) {
            $updateData['status'] = strtoupper($validated['status']);
        }
        if (isset($validated['visibility'])) {
            $updateData['visibility'] = strtoupper($validated['visibility']);
        }
        if (isset($validated['reading_time']) || isset($validated['readingTime'])) {
            $updateData['reading_time'] = $validated['reading_time'] ?? $validated['readingTime'];
        }
        if (isset($validated['category_id'])) {
            $updateData['category_id'] = $validated['category_id'];
        } elseif (isset($validated['category'])) {
            $updateData['category_id'] = Category::where('slug', $validated['category'])->value('id');
        }

        if (!empty($updateData)) {
            $article->update(array_filter($updateData, fn($value) => $value !== null));
        }

        if (isset($validated['status']) && strtoupper($validated['status']) === 'PUBLISHED' && !$article->published_at) {
            $article->update(['published_at' => now()]);
        }

        if (isset($validated['tag_ids']) || isset($validated['tags'])) {
            $article->tags()->sync($this->resolveTagIds($validated));
        }

        return response()->json(['data' => $article->load(['author', 'category', 'tags'])]);
    }

    private function resolveTagIds(array $validated): array
    {
        if (isset($validated['tag_ids'])) {
            return $validated['tag_ids'];
        }

        if (empty($validated['tags'])) {
            return [];
        }

        return array_map(function ($tagName) {
            return Tag::firstOrCreate(
                ['slug' => Str::slug($tagName)],
                ['name' => $tagName]
            )->id;
        }, $validated['tags']);
    }

    public function destroy(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json(['message' => 'Article not found'], 404);
        }

        $article->delete();

        return response()->json(['message' => 'Article deleted']);
    }

    public function publish(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json(['message' => 'Article not found'], 404);
        }

        $article->update([
            'status' => 'PUBLISHED',
            'published_at' => now(),
        ]);

        return response()->json(['data' => $article]);
    }

    public function unpublish(string $id): JsonResponse
    {
        $article = Article::find($id);

        if (!$article) {
            return response()->json(['message' => 'Article not found'], 404);
        }

        $article->update([
            'status' => 'DRAFT',
        ]);

        return response()->json(['data' => $article]);
    }
}
