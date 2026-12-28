<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RatingRequest;
use App\Models\Media;
use App\Models\Rating;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class RatingController extends Controller
{
    // Mengambil rating milik pengguna yang sedang login
    private function findRating(
        Request $request,
        Media $medium
    ): ?Rating {

        return $request->user()
            ->ratings()
            ->where('media_id', $medium->id)
            ->first();
    }

    // GET: Menampilkan rating sendiri
    public function show(
        Request $request,
        Media $medium
    ): JsonResponse {

        return response()->json([
            'data' => $this->findRating($request, $medium),
        ]);
    }

    // POST: Menambahkan rating
    public function store(
        RatingRequest $request,
        Media $medium
    ): JsonResponse {

        $rating = $request->user()
            ->ratings()
            ->firstOrCreate(
                ['media_id' => $medium->id],
                ['rating' => $request->validated('rating')]
            );

        if (!$rating->wasRecentlyCreated) {
            return response()->json([
                'message' => 'Kamu sudah memberikan rating. Silakan edit rating sebelumnya.',
            ], 409);
        }

        return response()->json([
            'message' => 'Rating berhasil ditambahkan.',
            'data' => $rating,
        ], 201);
    }

    // PATCH: Mengubah rating sendiri
    public function update(
        RatingRequest $request,
        Media $medium
    ): JsonResponse {

        $rating = $this->findRating($request, $medium);

        if (!$rating) {
            return response()->json([
                'message' => 'Rating belum tersedia.',
            ], 404);
        }

        $rating->update([
            'rating' => $request->validated('rating'),
        ]);

        return response()->json([
            'message' => 'Rating berhasil diperbarui.',
            'data' => $rating,
        ], 200);
    }

    // DELETE: Menghapus rating sendiri
    public function destroy(
        Request $request,
        Media $medium
    ): JsonResponse {

        $rating = $this->findRating($request, $medium);

        if (!$rating) {
            return response()->json([
                'message' => 'Rating tidak ditemukan.',
            ], 404);
        }

        $rating->delete();

        return response()->json([
            'message' => 'Rating berhasil dihapus.',
        ], 200);
    }
}
