<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Media;
use Illuminate\Http\JsonResponse;

class UserMediaController extends Controller
{
    /**
     * Menambahkan media ke koleksi pengguna.
     */
    public function attach(User $user, Media $media): JsonResponse
    {
        // Periksa apakah media sudah ada di koleksi pengguna.
        if ($user->media()->where('media.id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi pengguna.',
            ], 409);
        }

        $user->media()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi pengguna.',
            'user_id' => $user->id,
            'media_id' => $media->id,
        ], 201);
    }

    /**
     * Menghapus media dari koleksi pengguna.
     */
    public function detach(User $user, Media $media): JsonResponse
    {
        $detached = $user->media()->detach($media->id);

        if ($detached === 0) {
            return response()->json([
                'message' => 'Media tidak ditemukan dalam koleksi pengguna.',
            ], 404);
        }

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi pengguna.',
            'user_id' => $user->id,
            'media_id' => $media->id,
        ], 200);
    }
}
