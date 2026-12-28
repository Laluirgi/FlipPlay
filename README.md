# FlipPlay

## Deskripsi Project

FlipPlay merupakan platform katalog hiburan digital
yang menyediakan konten Anime, Drama, Manga, dan Light Novel.

Frontend terintegrasi dengan Laravel REST API dan mendukung
autentikasi JWT, role-based access control, Creator Studio,
upload poster, serta validasi data.

## Teknologi

- Laravel 12
- PHP
- MySQL
- JWT Authentication
- HTML
- Tailwind CSS
- Vanilla JavaScript
- Fetch API
- Postman

## Cara Menjalankan Backend

1. Masuk ke folder Laravel yang berisi file artisan.
2. Jalankan composer install apabila dependency belum terpasang.
3. Sesuaikan konfigurasi database pada .env.
4. Jalankan php artisan migrate.
5. Jalankan php artisan storage:link.
6. Jalankan php artisan optimize:clear.
7. Jalankan php artisan serve.

Backend berjalan pada:
http://127.0.0.1:8000

## Cara Menjalankan Frontend

1. Buka folder Modul1_Web menggunakan VS Code.
2. Jalankan npm install apabila diperlukan.
3. Jalankan npm run build:css.
4. Buka src/index.html menggunakan Live Server.

Frontend berjalan pada port 5501.

## Akun Demo Lokal

User:
- Email: demo@flipplay.test
- Password: password

Creator:
- Email: creator@flipplay.test
- Password: Creator123!

Akun tersedia setelah seeder terkait dijalankan.
Kredensial ini hanya digunakan untuk demonstrasi lokal.

## Fitur

- Register dan login.
- Penyimpanan token JWT.
- Role user dan creator.
- Route guard Creator Studio.
- Menampilkan katalog dari REST API.
- Menambahkan dan menghapus media.
- Upload poster menggunakan FormData.
- Loading state.
- Validasi error per field.
- Penanganan HTTP 401 dan 403.
- Logout dan invalidasi token.

## Konfigurasi API

Base URL didefinisikan secara terpusat pada src/script.js.

http://127.0.0.1:8000/api

## Struktur Folder

src/
    index.html      : Home, Login, Register dan Creator Studio.
    script.js       : Konfigurasi API dan autentikasi.
    home.js         : Logika utama frontend.
    catalog.js      : Integrasi katalog berdasarkan kategori.
    main.css        : Styling frontend.

backend/
    app/            : Controller, model, middleware dan validation.
    routes/         : Routing REST API.
    database/       : Migration dan seeder.
    postman/        : Collection pengujian API.

## Postman Collection

Import file berikut:

backend/postman/FlipPlay_Modul5.postman_collection.json