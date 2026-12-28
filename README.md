<h1 align="center">FlipPlay</h1>
<p align="center">
<img width="500" height="300" alt="final_duet" src="https://github.com/user-attachments/assets/d1bb0e90-c456-4728-8cd3-77ca0178f292" />
</p>

FlipPlay adalah aplikasi katalog hiburan digital yang dikembangkan selama praktikum Pemrograman Web Modul 1–6 . Aplikasi menyediakan katalog Anime, Drama, Manga, dan Light Novel, serta Creator Studio untuk pengelolaan konten.

Frontend berbasis HTML, Tailwind CSS, dan JavaScript terintegrasi dengan Laravel REST API dan database MySQL.

## Fitur dan Cara Penggunaan

| Fitur | Cara penggunaan |
| --- | --- |
| Registrasi | Pilih Register, isi nama, email, password minimal 8 karakter dan konfirmasi password, lalu kirim formulir. Akun baru memiliki role `user`. |
| Login dan logout | Masuk melalui halaman Login menggunakan akun terdaftar. Pilih Logout untuk mengakhiri sesi. |
| Katalog publik | Buka Home atau pilih kategori Anime, Drama, Manga, atau Light Novel untuk melihat media dari API tanpa harus login. |
| Pencarian dan filter Aura | Pada halaman kategori, masukkan judul pada kolom pencarian atau pilih filter genre yang tersedia. |
| Creator Studio | Login dengan akun creator, kemudian buka menu Creator Studio. Role pengguna diperiksa melalui frontend dan middleware backend. |
| Tambah media | Di Creator Studio, isi judul, tipe, genre, tahun rilis, dan deskripsi sesuai kebutuhan, lalu simpan. |
| Upload poster | Pilih media di Creator Studio, unggah gambar JPG, JPEG, PNG, atau WEBP maksimal 2 MB. Poster juga dapat diganti melalui formulir upload. |
| Hapus media | Pilih Hapus Konten pada kartu media di Creator Studio, lalu konfirmasi tindakan. |
| Validasi dan status antarmuka | Aplikasi menampilkan status loading, data kosong, error validasi, serta pesan kegagalan autentikasi atau akses. |

Fitur backend yang juga tersedia melalui API:

- Melihat detail media berdasarkan ID.
- Memperbarui data media dengan metode PUT/PATCH (belum tersedia form edit media pada frontend).
- Menambah dan menghapus relasi user–media melalui endpoint koleksi (belum terintegrasi dengan tampilan koleksi pengguna).

## Teknologi

- Frontend: HTML, Tailwind CSS 4, Vanilla JavaScript, dan Fetch API.
- Backend: PHP, Laravel 12, REST API, dan Eloquent ORM.
- Database: MySQL.
- Autentikasi: JWT menggunakan `php-open-source-saver/jwt-auth`.
- Pengujian API: Postman.

## Prasyarat

Siapkan PHP 8.2 atau lebih baru yang kompatibel dengan dependency project, Composer, Node.js dan npm, MySQL (misalnya melalui Laragon), Git, serta VS Code dengan ekstensi Live Server. Gunakan Postman untuk menguji API.

## Instalasi dan Konfigurasi

Buka folder root repository FlipPlay di VS Code. Pastikan layanan MySQL sudah berjalan.

> Langkah konfigurasi berikut ditujukan untuk instalasi baru. Apabila project sudah berjalan dan file `.env`, APP_KEY, atau JWT_SECRET sudah tersedia, pertahankan konfigurasi tersebut; tidak perlu membuat ulang key atau secret.

### 1. Siapkan backend

Dari terminal root repository:

```bash
cd backend
composer install
```

Jika file `.env` belum tersedia, salin `.env.example` menjadi `.env`. Contoh perintah PowerShell di Windows:

```powershell
Copy-Item .env.example .env
```

Buat database MySQL bernama `flipplay_api` melalui HeidiSQL, phpMyAdmin, atau MySQL CLI:

```sql
CREATE DATABASE IF NOT EXISTS flipplay_api;
```

Sesuaikan konfigurasi pada `backend/.env`:

```dotenv
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay_api
DB_USERNAME=root
DB_PASSWORD=

CREATOR_EMAIL=creator@flipplay.test
CREATOR_PASSWORD=
```

Isi `DB_USERNAME` dan `DB_PASSWORD` sesuai akun database lokal. Password kosong hanya cocok apabila MySQL lokal memang dikonfigurasi demikian. Isi `CREATOR_PASSWORD` dengan password yang kamu tentukan sebelum menjalankan seeder. Jangan mengunggah file `.env` atau kredensial asli ke GitHub.

Jika APP_KEY dan JWT_SECRET masih kosong atau belum tersedia, jalankan perintah yang sesuai satu kali:

```bash
php artisan key:generate
php artisan jwt:secret
```

Jalankan migration dan buat akun creator:

```bash
php artisan optimize:clear
php artisan migrate
php artisan db:seed --class=CreatorSeeder
```

Untuk instalasi baru, jalankan perintah berikut agar poster dapat diakses melalui URL:

```bash
php artisan storage:link
```

Akun creator dibuat oleh `CreatorSeeder` berdasarkan variabel lingkungan di atas. Akun user biasa dapat dibuat melalui halaman Register. Seeder creator akan memperbarui akun dengan email yang sama apabila dijalankan kembali.

### 2. Jalankan backend

Masih dari folder `backend`:

```bash
php artisan serve --host=127.0.0.1 --port=8000
```

Backend: http://127.0.0.1:8000

Base URL API: http://127.0.0.1:8000/api

### 3. Jalankan frontend

Buka terminal baru dari root repository FlipPlay:

```bash
npm install
npm run build:css
```

Untuk membangun CSS secara otomatis ketika melakukan perubahan styling, tersedia perintah opsional:

```bash
npm run watch:css
```

Buka `src/index.html` menggunakan Live Server (klik kanan file, pilih **Open with Live Server**). Konfigurasi project menggunakan port 5501.

Alamat frontend: http://127.0.0.1:5501/src/index.html

### 4. Konfigurasi alamat API dan CORS

Alamat API frontend didefinisikan pada `src/script.js`:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api";
```

Jika port backend diubah, sesuaikan base URL tersebut dan APP_URL pada `.env`. Jika port frontend diubah, sesuaikan daftar origin yang diizinkan dalam `backend/config/cors.php`. Pada konfigurasi saat ini, port frontend 5500 dan 5501 (localhost atau 127.0.0.1) telah diizinkan.

Setelah mengubah konfigurasi Laravel, jalankan `php artisan optimize:clear`.

## Struktur Project

```text
FlipPlay/
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/Api/
│   │   │   ├── Middleware/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   └── Models/
│   ├── bootstrap/app.php
│   ├── config/
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   ├── routes/api.php
│   ├── storage/
│   └── .env.example
├── php-section/
│   ├── Models/
│   ├── Services/
│   └── index.php
├── src/
│   ├── index.html
│   ├── anime.html
│   ├── drama.html
│   ├── manga.html
│   ├── light-novel.html
│   ├── script.js
│   ├── home.js
│   ├── catalog.js
│   ├── main.css
│   └── output.css
├── package.json
└── README.md
```

- `src/script.js`: konfigurasi API, pengelolaan sesi JWT, fungsi `apiFetch()`, pagination, dan pembuatan kartu media.
- `src/home.js`: logika autentikasi, Home, Creator Studio, serta penanganan formulir.
- `src/catalog.js`: pemuatan katalog berdasarkan kategori, pencarian judul, dan filter Aura.
- `backend/routes/api.php`: definisi endpoint dan pengaturan akses.
- `backend/app/Http/Controllers/Api/`: logika autentikasi, media, serta relasi koleksi.
- `backend/app/Http/Requests/`: validasi input media.
- `backend/app/Http/Resources/`: format respons JSON media.
- `backend/app/Models/`: model Eloquent dan relasi database.
- `php-section/`: latihan PHP dari pengembangan awal project, terpisah dari API Laravel.

## Database dan Alur Aplikasi

Tabel utama:

| Tabel | Fungsi |
| --- | --- |
| `users` | Menyimpan akun pengguna, password yang di-hash, dan role. |
| `media` | Menyimpan judul, tipe, genre, deskripsi, tahun rilis, dan URL poster. |
| `media_user` | Pivot table untuk relasi many-to-many antara pengguna dan media. |

Alur utama: frontend mengirim HTTP request melalui Fetch API, Laravel memproses route dan middleware sesuai endpoint, controller memvalidasi input dan mengakses MySQL melalui Eloquent, kemudian respons JSON ditampilkan kembali pada frontend.

File poster disimpan pada disk public di `storage/app/public/media/posters`. URL poster disimpan pada database dan ditampilkan pada kartu media.

## Endpoint REST API

Seluruh endpoint di bawah menggunakan prefix `/api`. Endpoint dengan akses login atau creator memerlukan header `Authorization: Bearer <token>`.

| Method | Endpoint | Akses | Kegunaan |
| --- | --- | --- | --- |
| POST | `/auth/register` | Publik | Membuat akun user |
| POST | `/auth/login` | Publik | Login dan memperoleh JWT |
| GET | `/auth/me` | Login | Melihat profil pengguna |
| POST | `/auth/logout` | Login | Mengakhiri sesi |
| GET | `/user` | Login | Melihat informasi pengguna |
| GET | `/media` | Publik | Daftar media dengan filter dan pagination |
| GET | `/media/{id}` | Publik | Detail media |
| GET | `/creator/media` | Creator | Daftar media Creator Studio |
| GET | `/creator/media/{id}` | Creator | Detail media Creator Studio |
| POST | `/creator/media` | Creator | Menambahkan media |
| PUT/PATCH | `/creator/media/{id}` | Creator | Memperbarui media |
| DELETE | `/creator/media/{id}` | Creator | Menghapus media |
| POST | `/creator/media/{id}/poster` | Creator | Upload atau mengganti poster |
| POST | `/users/{user}/media/{media}` | Login | Menambah relasi koleksi |
| DELETE | `/users/{user}/media/{media}` | Login | Menghapus relasi koleksi |

Endpoint POST, PUT/PATCH, dan DELETE pada `/media` dari modul sebelumnya juga tersedia untuk creator. Gunakan prefix `/creator/media` untuk operasi Creator Studio.

Contoh filter daftar media: `GET /api/media?type=anime&q=judul&genre=Fantasy&page=1`. Parameter `type` menerima `anime`, `drama`, `manga`, atau `light_novel`.

## Pengujian dengan Postman

Buat environment Postman yang memiliki variabel berikut:

| Variabel | Nilai |
| --- | --- |
| `base_url` | `http://127.0.0.1:8000/api` |
| `token` | Token pengguna hasil login |
| `media_id` | ID media yang digunakan untuk pengujian |

Gunakan header `Accept: application/json`. Pada request dengan body JSON, gunakan `Content-Type: application/json`. Untuk endpoint terproteksi, pilih **Authorization → Bearer Token** dan gunakan `{{token}}`. Upload poster menggunakan **Body → form-data**, dengan key `poster` bertipe File.

Contoh request login:

```http
POST {{base_url}}/auth/login
```

Isi body raw JSON dengan email dan password akun lokal yang sudah dibuat.

Salin nilai `access_token` dari respons login ke variabel `token`. Gunakan token creator untuk menguji fitur Creator Studio, dan token user biasa untuk menguji penolakan akses.

### Skenario pengujian

| Pengujian | Hasil yang diharapkan |
| --- | --- |
| Register dengan data valid | HTTP 201 |
| Login dengan akun valid | HTTP 200 dan access token |
| Login dengan password salah | HTTP 401 |
| GET daftar media tanpa token | HTTP 200 |
| GET detail media dengan ID valid | HTTP 200 |
| GET detail media dengan ID yang tidak tersedia | HTTP 404 |
| GET profil tanpa token | HTTP 401 |
| Akses Creator Studio menggunakan token user biasa | HTTP 403 |
| Tambah media dengan data valid menggunakan token creator | HTTP 201 |
| Tambah media dengan tipe yang tidak valid | HTTP 422 |
| Update media dengan data valid | HTTP 200 |
| Upload poster valid | HTTP 200 |
| Upload poster dengan tipe file tidak valid atau ukuran lebih dari 2 MB | HTTP 422 |
| Hapus media dengan token creator | HTTP 200 |

### Import Postman Collection

File pengujian API tersedia pada folder `postman/`:

- `flipplay.postman_collection.json`
- `FlipPlay_Local.postman_environment.json`

Import kedua file tersebut ke Postman, aktifkan
environment FlipPlay Local, lalu lakukan login untuk
memperoleh token JWT sebelum menguji endpoint terproteksi.

## Status Pengembangan

Project ini merupakan hasil pengembangan Modul 1–6 dan menjadi dasar pengerjaan Development Challenge UAP.

- Form edit media pada frontend belum tersedia, meskipun API update sudah ada.
- Endpoint tambah/hapus koleksi tersedia, tetapi belum terhubung ke UI koleksi pribadi. Otorisasi kepemilikan koleksi masih perlu diperkuat.
- Form kontak masih melakukan validasi secara lokal dan belum mengirim pesan ke server.
- Filter Binge Mode belum digunakan karena database belum memiliki atribut jumlah episode.

## Development Challenge UAP

Pada Development Challenge UAP, FlipPlay dikembangkan dengan
penambahan fitur Rating Media yang memungkinkan pengguna
memberikan penilaian terhadap media yang tersedia pada katalog.

Rating bersifat individual berdasarkan pengguna yang sedang
terautentikasi. Setiap pengguna dapat memberikan satu rating
pada setiap media, serta mengubah dan menghapus rating
miliknya sendiri.

### Fitur Tambahan UAP

- Memberikan rating pada media di katalog FlipPlay.
- Menampilkan rating milik pengguna yang sedang login.
- Mengedit rating yang telah diberikan.
- Menghapus rating yang telah diberikan.
- Menyimpan rating secara independen untuk setiap pengguna.
- Mengintegrasikan fitur rating dengan Laravel REST API.
- Menggunakan JWT Authentication untuk menentukan identitas pengguna.
- Memvalidasi nilai rating pada backend.
- Mencegah duplikasi rating pada media yang sama oleh pengguna yang sama.

### Kategori Rating

| Nilai | Keterangan |
| --- | --- |
| 1 | Sangat Buruk |
| 2 | Buruk |
| 3 | Cukup |
| 4 | Baik |
| 5 | Sangat Baik |

### Alur Fitur Rating

1. Pengguna melakukan login untuk memperoleh token JWT.
2. Pengguna membuka katalog FlipPlay.
3. Pengguna memilih tombol Rating Saya pada media.
4. Frontend mengirim request GET untuk mengambil rating pengguna.
5. Backend memeriksa autentikasi dan mencari rating berdasarkan
   identitas pengguna serta media yang dipilih.
6. Pengguna memilih salah satu kategori rating.
7. Frontend mengirim request POST jika rating belum tersedia,
   atau PATCH jika rating sudah tersedia.
8. Backend memvalidasi input dan menyimpan data ke tabel ratings.
9. Backend mengembalikan respons JSON.
10. Frontend memperbarui tampilan rating berdasarkan respons API.
11. Pengguna dapat menghapus rating melalui request DELETE.