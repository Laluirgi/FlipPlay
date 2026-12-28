<?php
declare(strict_types=1);

namespace FlipPlay\Services;

use FlipPlay\Models\Media;

final class Library
{
    /** @var Media[] */
    private array $media = [];

    /** @var array<string, int[]> Username => daftar ID media */
    private array $userCollections = [];

    public function addMedia(Media $item): void
    {
        foreach ($this->media as $existing) {
            if ($existing->getId() === $item->getId()) {
                throw new \InvalidArgumentException(
                    'ID media sudah digunakan.'
                );
            }
        }

        $this->media[] = $item;
    }

    public function getAll(): array
    {
        return $this->media;
    }

    public function showCollection(): string
    {
        if ($this->media === []) {
            return 'Library masih kosong.';
        }

        return implode(PHP_EOL, array_map(
            fn(Media $item): string => $item->getDetails(),
            $this->media
        ));
    }

    public function searchByTitle(string $keyword): array
    {
        $keyword = mb_strtolower(trim($keyword));

        return array_values(array_filter(
            $this->media,
            fn(Media $item): bool => str_contains(
                mb_strtolower($item->getTitle()),
                $keyword
            )
        ));
    }

    public function findById(int $id): ?Media
    {
        foreach ($this->media as $item) {
            if ($item->getId() === $id) {
                return $item;
            }
        }

        return null;
    }

    public function addToUserCollection(
        string $username,
        int $mediaId
    ): bool {
        $username = trim($username);

        if ($username === '') {
            throw new \InvalidArgumentException(
                'Nama pengguna tidak boleh kosong.'
            );
        }

        // Pastikan media tersedia di library
        if ($this->findById($mediaId) === null) {
            return false;
        }

        // Membuat koleksi jika belum tersedia
        $this->userCollections[$username] ??= [];

        // Mencegah media yang sama ditambahkan dua kali
        if (in_array(
            $mediaId,
            $this->userCollections[$username],
            true
        )) {
            return false;
        }

        $this->userCollections[$username][] = $mediaId;

        return true;
    }

    // Mengambil media milik pengguna
    public function getUserCollection(string $username): array
    {
        $mediaIds = $this->userCollections[trim($username)] ?? [];

        return array_values(array_filter(
            array_map(
                fn(int $id): ?Media => $this->findById($id),
                $mediaIds
            ),
            fn(?Media $item): bool => $item !== null
        ));
    }

    // Menampilkan koleksi media pengguna
    public function showUserCollection(string $username): string
    {
        $collection = $this->getUserCollection($username);

        if ($collection === []) {
            return 'Koleksi pengguna '
                . $username
                . ' masih kosong.';
        }

        return implode(PHP_EOL, array_map(
            fn(Media $item): string => $item->getDetails(),
            $collection
        ));
    }
}
