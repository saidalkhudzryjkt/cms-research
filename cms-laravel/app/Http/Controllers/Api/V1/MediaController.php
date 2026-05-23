<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Media::with(['uploader', 'article']);

        if ($request->has('article_id')) {
            $query->where('article_id', $request->article_id);
        }

        if ($request->has('uploader_id')) {
            $query->where('uploader_id', $request->uploader_id);
        }

        if ($request->has('mime_type')) {
            $query->where('mime_type', 'like', '%' . $request->mime_type . '%');
        }

        $media = $query->orderBy('created_at', 'desc')
                      ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => [
                'data' => $media->items(),
                'total' => $media->total(),
                'page' => $media->currentPage(),
                'limit' => $media->perPage(),
                'hasMore' => $media->hasMorePages(),
            ]
        ]);
    }

    public function upload(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file' => 'required|file|max:10240', // Max 10MB
            'article_id' => 'nullable|exists:articles,id',
            'alt' => 'nullable|string|max:191',
        ]);

        $file = $request->file('file');
        $filename = time() . '_' . Str::random(10) . '.' . $file->getClientOriginalExtension();
        $key = 'media/' . $filename;
        
        // For now, store file locally. In production, use S3 or similar
        $path = $file->storeAs('media', $filename, 'public');
        $url = asset('storage/' . $path);

        $media = Media::create([
            'id' => (string) Str::uuid(),
            'filename' => $filename,
            'key' => $key,
            'url' => $url,
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
            'alt' => $validated['alt'] ?? null,
            'uploader_id' => $request->user()->id,
            'article_id' => $validated['article_id'] ?? null,
        ]);

        return response()->json(['data' => $media->load(['uploader', 'article'])], 201);
    }

    public function destroy(string $id): JsonResponse
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json(['message' => 'Media not found'], 404);
        }

        // Delete file from storage
        if (Storage::disk('public')->exists('media/' . $media->filename)) {
            Storage::disk('public')->delete('media/' . $media->filename);
        }

        $media->delete();

        return response()->json(['message' => 'Media deleted']);
    }
}
