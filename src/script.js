// ==================================================
// FLIPPLAY - MODUL 6
// Centralized API, JWT Authentication, dan Utilities
// ==================================================

(() => {

    // 1. Konfigurasi base URL terpusat
    const API_BASE_URL = "http://127.0.0.1:8000/api";

    // 2. Mengambil token dari localStorage
    function getToken() {
        return localStorage.getItem("token");
    }

    function getRole() {
        return localStorage.getItem("userRole");
    }

    // 3. Menyimpan data pengguna
    function saveUser(user) {
        localStorage.setItem("userRole", user.role);
        localStorage.setItem("userName", user.name);
    }

    function saveSession(result) {
    const token = result.token || result.access_token;

    localStorage.setItem("token", token);
    saveUser(result.user);
    }

    // 4. Menghapus sesi pengguna
    function clearSession() {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userName");
    }

    // 5. Navigasi dan pesan antartampilan
    function navigate(hash, message = "") {
        if (message) {
            sessionStorage.setItem("flipplayNotice", message);
        }

        const target = new URL(
            "./index.html" + hash,
            window.location.href
        );

        if (window.location.href === target.href) {
            window.dispatchEvent(new Event("flipplay:notice"));
        } else {
            window.location.href = target.href;
        }
    }

    // 6. Menangani token kedaluwarsa atau tidak valid
    function handleExpiredSession() {
        clearSession();

        navigate(
            "#login",
            "Sesi telah berakhir atau token tidak valid. Silakan login kembali."
        );
    }

    // 7. Fungsi fetch terpusat
    async function apiFetch(endpoint, options = {}) {
        const {
            method = "GET",
            body,
            protectedRoute = false
        } = options;

        const headers = {
            "Accept": "application/json"
        };

        const token = getToken();

        // JWT hanya dikirimkan ke endpoint yang membutuhkan autentikasi
        if (protectedRoute && token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers
        };

        // FormData tidak menggunakan Content-Type manual
        if (body instanceof FormData) {
            config.body = body;
        } else if (body !== undefined) {
            headers["Content-Type"] = "application/json";
            config.body = JSON.stringify(body);
        }

        let response;

        try {
            response = await fetch(
                `${API_BASE_URL}${endpoint}`,
                config
            );
        } catch {
            throw new Error(
                "Tidak dapat terhubung ke server. Periksa backend dan konfigurasi CORS."
            );
        }

        const raw = await response.text();

        let result = null;

        try {
            result = raw ? JSON.parse(raw) : null;
        } catch {
            // Respons non-JSON ditangani di bawah
        }

        // 8. Error handling terpusat
        if (!response.ok) {
            const error = new Error(
                result?.message ||
                `Permintaan gagal (HTTP ${response.status}).`
            );

            error.status = response.status;
            error.errors = result?.errors || {};

            // 401 pada protected route berarti sesi tidak valid
            if (response.status === 401 && protectedRoute) {
                handleExpiredSession();

                error.message =
                    "Sesi berakhir. Silakan login kembali.";
            }

            // 403 berarti role tidak memiliki izin
            if (response.status === 403) {
                error.message =
                    "Akses ditolak (403). Akun tidak memiliki izin.";
            }

            throw error;
        }

        if (raw && result === null) {
            throw new Error(
                "Respons backend bukan JSON. Periksa log atau konfigurasi PHP."
            );
        }

        return result;
    }

    // 9. Mengambil seluruh halaman pagination Laravel
    async function getAllMedia(
        endpoint = "/media",
        filters = {},
        protectedRoute = false
    ) {
        const items = [];
        let page = 1;
        let lastPage = 1;

        do {
            const params = new URLSearchParams(filters);
            params.set("page", String(page));

            const result = await apiFetch(
                `${endpoint}?${params.toString()}`,
                { protectedRoute }
            );

            if (!Array.isArray(result?.data)) {
                throw new Error("Format respons media tidak sesuai.");
            }

            items.push(...result.data);

            lastPage = Number(result.meta?.last_page) || 1;
            page++;

        } while (page <= lastPage);

        return items;
    }

    // 10. Memastikan URL poster menggunakan HTTP atau HTTPS
    function safePosterUrl(value) {
        if (!value) return null;

        try {
            const origin = new URL(API_BASE_URL).origin;
            const url = new URL(value, `${origin}/`);

            return ["http:", "https:"].includes(url.protocol)
                ? url.href
                : null;
        } catch {
            return null;
        }
    }

    // 11. Membuat kartu media secara aman
    function createMediaCard(media, actions = []) {

    const card = document.createElement("article");
    card.className = "fp-card";

    // Area poster
    const cover = document.createElement("div");
    cover.className = "fp-card-media";

    function placeholder() {
        const box = document.createElement("div");

        box.className = "fp-placeholder";
        box.textContent = "Poster belum tersedia";

        return box;
    }

    const poster = safePosterUrl(media.poster_url);

    if (poster) {
        const img = document.createElement("img");

        img.alt = `Poster ${media.title}`;
        img.loading = "lazy";
        img.decoding = "async";

        img.addEventListener("error", () => {
            img.replaceWith(placeholder());
        }, { once: true });

        img.src = poster;

        cover.append(img);

    } else {

        cover.append(placeholder());

    }

    // Label jenis media

    const typeNames = {
        anime: "Anime",
        drama: "Drama",
        manga: "Manga",
        light_novel: "Light Novel"
    };

    const label = document.createElement("span");

    label.className = "fp-type";
    label.textContent = typeNames[media.type] || "Media";

    cover.append(label);

    // Isi kartu

    const body = document.createElement("div");
    body.className = "fp-card-body";

    const title = document.createElement("h3");
    title.textContent = media.title || "Tanpa judul";

    const meta = document.createElement("p");

    meta.className = "fp-muted";

    meta.textContent =
        [media.release_year, media.genre]
            .filter(Boolean)
            .join(" · ") || "Informasi belum tersedia";

    const desc = document.createElement("p");

    desc.className = "fp-description";
    desc.textContent = media.description || "Belum ada sinopsis.";

    body.append(title, meta);

    // Sinopsis panjang dapat dibuka tanpa membuat
    // kartu terlalu tinggi.

    if (desc.textContent.length > 160) {

        const details = document.createElement("details");
        details.className = "fp-details";

        const summary = document.createElement("summary");
        summary.textContent = "Baca sinopsis";

        details.append(summary, desc);

        body.append(details);

    } else {

        body.append(desc);

    }

    // Area tombol

    const controls = document.createElement("div");
    controls.className = "fp-card-actions";

    // Lihat poster

    if (poster) {

        const link = document.createElement("a");

        link.href = poster;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "fp-poster-link";
        link.textContent = "Lihat poster ↗";

        controls.append(link);

    }

    // Tombol khusus Creator Studio.
    // Callback hapus konten tetap menggunakan logika asli.

    actions.forEach((action) => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = action.className || "fp-btn";
        button.textContent = action.label;

        button.addEventListener("click", () => {
            action.onClick(button);
        });

        controls.append(button);

    });

    body.append(controls);
    card.append(cover, body);

    return card;
}

    // 12. Fungsi yang dapat digunakan home.js dan catalog.js
    window.FlipPlay = {
        apiFetch,
        getToken,
        getRole,
        saveUser,
        saveSession,
        clearSession,
        navigate,
        getAllMedia,
        createMediaCard
    };

})();