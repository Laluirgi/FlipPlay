<?php
declare(strict_types=1);

require_once __DIR__ . '/Models/Media.php';
require_once __DIR__ . '/Models/Anime.php';
require_once __DIR__ . '/Models/Drama.php';
require_once __DIR__ . '/Services/Library.php';

use FlipPlay\Models\Anime;
use FlipPlay\Models\Drama;
use FlipPlay\Services\Library;

$library = new Library();

$library->addMedia(new Anime(
    1,
    'Frieren: Beyond Journey\'s End',
    'Adventure, Fantasy',
    'Perjalanan Frieren setelah petualangan bersama pahlawan.',
    28
));

$library->addMedia(new Anime(
    2,
    'Berserk',
    'Dark Fantasy, Action',
    'Kisah Guts dalam dunia dark fantasy.',
    25
));

$library->addMedia(new Drama(
    3,
    'Gotham',
    'Crime, Drama',
    'Kisah kota Gotham sebelum Batman.',
    'Ended'
));

echo "=== FLIPPLAY: BACKEND ENGINE DEMO ==="
    . PHP_EOL;

echo "\n1. DAFTAR MEDIA TERSEDIA" . PHP_EOL;

echo $library->showCollection() . PHP_EOL;

echo "\n2. PENCARIAN JUDUL: 'frieren'" . PHP_EOL;

$results = $library->searchByTitle('frieren');

if ($results === []) {
    echo "Media tidak ditemukan." . PHP_EOL;
} else {
    foreach ($results as $item) {
        echo $item->getDetails() . PHP_EOL;
    }
}

echo "\n3. DETAIL MEDIA ID 2" . PHP_EOL;

$detail = $library->findById(2);

echo $detail?->getDetails()
    ?? 'Media tidak ditemukan.';

echo PHP_EOL;

$username = 'Irgi';

$library->addToUserCollection($username, 1);
$library->addToUserCollection($username, 3);


// Menampilkan koleksi pengguna
echo "\n4. KOLEKSI MEDIA MILIK PENGGUNA: "
    . $username
    . PHP_EOL;

echo $library->showUserCollection($username)
    . PHP_EOL;

echo "\nTotal media di library: "
    . count($library->getAll())
    . PHP_EOL;

echo "Total media milik {$username}: "
    . count($library->getUserCollection($username))
    . PHP_EOL;
