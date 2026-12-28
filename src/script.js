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
function ratingAction(media) {
    return {
        label: "Rating Saya",
        className: "fp-btn fp-secondary",
        onClick: () => openRatingDialog(media)
    };
}

async function openRatingDialog(media) {

    // Pengguna harus login terlebih dahulu
    if (!getToken()) {
        navigate(
            "#login",
            "Silakan login untuk memberikan rating."
        );
        return;
    }

    const endpoint = `/media/${media.id}/rating`;

    const dialog = document.createElement("dialog");
    dialog.className = "fp-rating-dialog";
    dialog.setAttribute(
        "aria-labelledby",
        "rating-dialog-title"
    );

    dialog.innerHTML = `
        <form class="fp-form">

            <h2 id="rating-dialog-title">Rating Saya</h2>

            <p class="fp-rating-media"></p>

            <label>
                Pilih rating

                <select name="rating" required>
                    <option value="">Pilih penilaian</option>
                    <option value="1">Sangat Buruk</option>
                    <option value="2">Buruk</option>
                    <option value="3">Cukup</option>
                    <option value="4">Baik</option>
                    <option value="5">Sangat Baik</option>
                </select>
            </label>

            <p class="fp-rating-status"
               role="status"
               aria-live="polite"></p>

            <button type="submit"
                    class="fp-btn rating-save">
                Simpan Rating
            </button>

            <button type="button"
                    class="fp-btn fp-danger rating-delete"
                    hidden>
                Hapus Rating
            </button>

            <button type="button"
                    class="fp-btn fp-secondary rating-close">
                Tutup
            </button>

        </form>
    `;

    dialog.querySelector(".fp-rating-media").textContent =
        media.title;

    const form = dialog.querySelector("form");
    const select = form.elements.rating;

    const saveButton =
        dialog.querySelector(".rating-save");

    const deleteButton =
        dialog.querySelector(".rating-delete");

    const closeButton =
        dialog.querySelector(".rating-close");

    const status =
        dialog.querySelector(".fp-rating-status");

    let currentRating = null;
    let loaded = false;
    let busy = false;

    const sessionToken = getToken();

    // Menampilkan pesan
    function setMessage(message, isError = false) {
        status.textContent = message;
        status.classList.toggle("rating-error", isError);
    }

    // Mengatur loading state
    function setBusy(value) {
        busy = value;

        select.disabled = busy || !loaded;
        saveButton.disabled = busy || !loaded;
        deleteButton.disabled = busy || !loaded;
        closeButton.disabled = busy;

        deleteButton.hidden =
            !loaded || currentRating === null;
    }

    // Menyesuaikan tampilan dengan rating pengguna
    function renderRating() {

        select.value = currentRating
            ? String(currentRating.rating)
            : "";

        saveButton.textContent = currentRating
            ? "Simpan Perubahan"
            : "Simpan Rating";

        deleteButton.hidden = currentRating === null;
    }

    // Memastikan akun tidak berubah selama dialog terbuka
    function checkSession() {

        if (getToken() === sessionToken) {
            return true;
        }

        loaded = false;

        setMessage(
            "Sesi berubah. Tutup lalu buka kembali rating.",
            true
        );

        return false;
    }

    // Menutup dialog
    closeButton.addEventListener("click", () => {
        dialog.close();
    });

    dialog.addEventListener("close", () => {
        dialog.remove();
    }, { once: true });

    dialog.addEventListener("cancel", (event) => {
        if (busy) {
            event.preventDefault();
        }
    });

    // CREATE dan UPDATE rating
    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (busy || !loaded) return;

        if (!checkSession()) {
            setBusy(false);
            return;
        }

        setBusy(true);
        setMessage("Menyimpan rating...");

        try {

            const result = await apiFetch(endpoint, {
                method: currentRating ? "PATCH" : "POST",
                protectedRoute: true,

                body: {
                    rating: Number(select.value)
                }
            });

            if (!checkSession()) return;

            currentRating = result.data;

            renderRating();
            setMessage(result.message);

        } catch (error) {

            setMessage(
                error.errors?.rating?.[0] || error.message,
                true
            );

        } finally {

            setBusy(false);

        }
    });

    // DELETE rating
    deleteButton.addEventListener("click", async () => {

        if (busy || !loaded || !currentRating) return;

        if (!checkSession()) {
            setBusy(false);
            return;
        }

        if (!window.confirm("Hapus rating media ini?")) {
            return;
        }

        setBusy(true);
        setMessage("Menghapus rating...");

        try {

            const result = await apiFetch(endpoint, {
                method: "DELETE",
                protectedRoute: true
            });

            if (!checkSession()) return;

            currentRating = null;

            renderRating();
            setMessage(result.message);

        } catch (error) {

            setMessage(error.message, true);

        } finally {

            setBusy(false);

        }
    });

    // Membuka dialog
    document.body.append(dialog);
    dialog.showModal();

    // GET rating milik pengguna yang sedang login
    setBusy(true);
    setMessage("Memuat rating...");

    try {

        const result = await apiFetch(endpoint, {
            protectedRoute: true
        });

        if (!checkSession()) return;

        currentRating = result.data;
        loaded = true;

        renderRating();

        setMessage(
            currentRating
                ? "Kamu sudah memberikan rating."
                : "Kamu belum memberikan rating."
        );

    } catch (error) {

        setMessage(
            error.message +
            " Tutup dan buka kembali untuk mencoba lagi.",
            true
        );

    } finally {

        setBusy(false);

    }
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
        createMediaCard,
        ratingAction
    };

})();

// NIM: 202410370110404