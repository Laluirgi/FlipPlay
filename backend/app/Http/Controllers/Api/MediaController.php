<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\MediaStoreRequest;
use App\Http\Requests\MediaUpdateRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;
use Illuminate\Filesystem\FilesystemAdapter;

class MediaController extends Controller
{
    // MODUL 6: GET media dengan filter kategori dan pencarian
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'type' => 'nullable|string|in:anime,drama,manga,light_novel',
            'q' => 'nullable|string|max:255',
            'genre' => 'nullable|string|max:255',
        ]);

        $query = Media::query();

        // Filter berdasarkan jenis media
        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }

        // Filter berdasarkan judul
        if (!empty($filters['q'])) {
            $query->where('title', 'like', '%' . $filters['q'] . '%');
        }

        // Filter berdasarkan genre
        if (!empty($filters['genre'])) {
            $query->where('genre', 'like', '%' . $filters['genre'] . '%');
        }

        // Konten terbaru ditampilkan terlebih dahulu
        $media = $query->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    // GET detail media
    public function show(Media $medium): MediaResource
    {
        return new MediaResource($medium);
    }

    // POST tambah media
    public function store(MediaStoreRequest $request): JsonResponse
    {
        $data = $request->validated();

        unset($data['poster']);

        if ($request->hasFile('poster')) {

            $path = $request->file('poster')
                ->store('media/posters', 'public');

            abort_if(!$path, 500, 'Gagal menyimpan poster.');

            $data['poster_url'] = $this->getPosterUrl($path);
        }

        $medium = Media::create($data);

        return (new MediaResource($medium))
            ->response()
            ->setStatusCode(201);
    }

    // PUT / PATCH update media
    public function update(
        MediaUpdateRequest $request,
        Media $medium
    ): MediaResource {

        $data = $request->validated();

        unset($data['poster']);

        $oldPoster = $medium->poster_url;
        $path = null;

        if ($request->hasFile('poster')) {

            $path = $request->file('poster')
                ->store('media/posters', 'public');

            abort_if(!$path, 500, 'Gagal menyimpan poster.');

            $data['poster_url'] = $this->getPosterUrl($path);
        }

        try {
            $medium->update($data);

        } catch (\Throwable $e) {

            if ($path) {
                Storage::disk('public')->delete($path);
            }

            throw $e;
        }

        // Poster lama dihapus setelah database berhasil diperbarui
        if ($path) {
            $this->deleteLocalPoster($oldPoster);
        }

        return new MediaResource($medium->refresh());
    }

    // DELETE media
    public function destroy(Media $medium): JsonResponse
    {
        $poster = $medium->poster_url;

        $medium->delete();

        $this->deleteLocalPoster($poster);

        return response()->json([
            'message' => 'Media berhasil dihapus.',
        ], 200);
    }

    // =============================================
    // MODUL 6: TAMBAHAN ENDPOINT UPLOAD POSTER
    // =============================================

    public function uploadPoster(
        Request $request,
        Media $medium
    ): MediaResource {

        // Validasi file upload
        $request->validate([
            'poster' => [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048'
            ],
        ], [
            'poster.required' => 'Poster wajib dipilih.',
            'poster.image' => 'File harus berupa gambar.',
            'poster.mimes' => 'Format poster harus JPG, JPEG, PNG, atau WEBP.',
            'poster.max' => 'Ukuran poster maksimal 2 MB.',
        ]);

        // Menyimpan URL poster sebelumnya
        $oldPoster = $medium->poster_url;

        // Menyimpan poster baru
        $path = $request->file('poster')
            ->store('media/posters', 'public');

        abort_if(!$path, 500, 'Gagal menyimpan poster.');

        try {

            // Memperbarui URL poster pada database
            $medium->update([
                'poster_url' => $this->getPosterUrl($path),
            ]);

        } catch (\Throwable $e) {

            // Hapus file baru jika update database gagal
            Storage::disk('public')->delete($path);

            throw $e;
        }

        // Menghapus poster lama setelah update berhasil
        $this->deleteLocalPoster($oldPoster);

        // Mengembalikan data terbaru
        return new MediaResource($medium->refresh());
    }

        private function getPosterUrl(string $path): string
    {
        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('public');

        return $disk->url($path);
    }

    // Menghapus poster lama dari storage
    private function deleteLocalPoster(?string $url): void
    {
        if (!$url) {
            return;
        }

        $path = parse_url($url, PHP_URL_PATH);

        if (
            is_string($path) &&
            str_starts_with($path, '/storage/media/posters/')
        ) {
            Storage::disk('public')->delete(
                substr($path, strlen('/storage/'))
            );
        }
    }
}
