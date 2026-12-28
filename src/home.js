// ==================================================
// FLIPPLAY - MODUL 6
// Home, Authentication, Creator Studio
// ==================================================

(() => {

    const FP = window.FlipPlay;
    const $ = (selector) => document.querySelector(selector);

    const homeView = $("#home-view");
    const loginView = $("#login-view");
    const registerView = $("#register-view");
    const creatorView = $("#creator-view");

    const studioPanel = $("#studio-panel");
    const studioStatus = $("#studio-status");
    const studioGrid = $("#studio-grid");

    const mediaForm = $("#media-form");
    const posterForm = $("#poster-form");
    const posterSelect = $("#poster-media-id");

    let routeVersion = 0;
    let studioVersion = 0;
    let homeVersion = 0;

    // ==========================================
    // 1. Notifikasi dan validasi
    // ==========================================

    function setStatus(element, message, isError = false) {
        element.textContent = message;
        element.classList.toggle("is-error", isError);
    }

    function showNotice() {
        const notice = sessionStorage.getItem("flipplayNotice");
        const element = $("#app-message");

        element.textContent = notice || "";
        element.hidden = !notice;

        sessionStorage.removeItem("flipplayNotice");
    }

    function clearErrors(form) {
        form.querySelectorAll("[data-error]").forEach((element) => {
            element.textContent = "";
        });
    }

    function showFormError(form, error) {
        const feedback = form.querySelector(".fp-feedback");

        setStatus(feedback, error.message, true);

        // Laravel mengembalikan errors dalam response 422
        Object.entries(error.errors || {}).forEach(
            ([field, messages]) => {

                const element = Array.from(
                    form.querySelectorAll("[data-error]")
                ).find((item) => item.dataset.error === field);

                if (element) {
                    element.textContent = Array.isArray(messages)
                        ? messages.join(" ")
                        : String(messages);
                }
            }
        );
    }

    // Handler form: loading, error, dan double-submit
    function bindForm(form, handler) {
        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const button = form.querySelector(
                'button[type="submit"]'
            );

            if (button.disabled) return;

            const originalText = button.textContent;
            const feedback = form.querySelector(".fp-feedback");

            clearErrors(form);

            button.disabled = true;
            button.textContent = "Memproses...";

            setStatus(feedback, "Sedang mengirim data...");

            try {
                await handler(form, feedback);
            } catch (error) {
                showFormError(form, error);
            } finally {
                button.disabled = false;
                button.textContent = originalText;
            }
        });
    }

    // ==========================================
    // 2. Menyesuaikan menu berdasarkan role
    // ==========================================

    function updateNavbar() {
        const isLoggedIn = Boolean(FP.getToken());
        const role = FP.getRole();

        $("#login-link").hidden = isLoggedIn;
        $("#register-link").hidden = isLoggedIn;
        $("#logout-btn").hidden = !isLoggedIn;

        // Creator Studio hanya muncul bagi creator
        $("#creator-link").hidden =
            !isLoggedIn || role !== "creator";

        $("#user-info").hidden = !isLoggedIn;

        $("#user-info").textContent = isLoggedIn
            ? `${localStorage.getItem("userName")} (${role})`
            : "Belum login";
    }

    // ==========================================
    // 3. Register pengguna
    // ==========================================

    bindForm($("#register-form"), async (form) => {
        const data = Object.fromEntries(
            new FormData(form).entries()
        );

        await FP.apiFetch("/auth/register", {
            method: "POST",
            body: data
        });

        // Role tidak dikirim dari frontend.
        // Backend menentukan role default sebagai user.

        $("#login-form").elements.email.value = data.email;

        form.reset();

        FP.navigate(
            "#login",
            "Registrasi berhasil. Silakan login."
        );
    });

    // ==========================================
    // 4. Login dan menyimpan JWT
    // ==========================================

    bindForm($("#login-form"), async (form) => {
        const data = Object.fromEntries(
            new FormData(form).entries()
        );

        const result = await FP.apiFetch("/auth/login", {
            method: "POST",
            body: data
        });

        if (!(result?.token || result?.access_token) || !result?.user?.role) {
            throw new Error("Respons login tidak lengkap.");
        }

        // Menyimpan token, role, dan nama pengguna
        FP.saveSession(result);

        updateNavbar();

        form.reset();

        FP.navigate(
            "#home",
            `Login berhasil. Selamat datang, ${result.user.name}!`
        );
    });

    // ==========================================
    // 5. Logout
    // ==========================================

    $("#logout-btn").addEventListener("click", async () => {
        const button = $("#logout-btn");

        if (button.disabled) return;

        button.disabled = true;
        button.textContent = "Logout...";

        let message = "Logout berhasil.";

        try {
            // Meminta backend menginvalidasi JWT
            await FP.apiFetch("/auth/logout", {
                method: "POST",
                protectedRoute: true
            });

        } catch (error) {
            message = error.status === 401
                ? "Sesi telah berakhir. Silakan login kembali."
                : "Sesi lokal dihapus, tetapi logout server belum terkonfirmasi.";

        } finally {
            // Token tetap dihapus dari browser
            FP.clearSession();

            updateNavbar();

            button.disabled = false;
            button.textContent = "Logout";

            FP.navigate("#login", message);
        }
    });

    // ==========================================
    // 6. GET katalog pada halaman utama
    // ==========================================

    async function loadHome() {
        const version = ++homeVersion;
        const grid = $("#home-grid");
        const status = $("#home-status");
        const button = $("#refresh-media");

        button.disabled = true;

        grid.replaceChildren();

        setStatus(status, "Sedang memuat katalog FlipPlay...");

        try {
            const items = await FP.getAllMedia("/media");

            if (version !== homeVersion) return;

            items.forEach((media) => {

                grid.append(
                    FP.createMediaCard(media, [
                        FP.ratingAction(media)
                    ])
                );

            });

            setStatus(
                status,
                items.length
                    ? `${items.length} konten tersedia.`
                    : "Belum ada konten."
            );

        } catch (error) {
            if (version === homeVersion) {
                setStatus(status, error.message, true);
            }
        } finally {
            if (version === homeVersion) {
                button.disabled = false;
            }
        }
    }

    $("#refresh-media").addEventListener("click", loadHome);

    // ==========================================
    // 7. GET daftar konten Creator Studio
    // ==========================================

    async function loadStudio(selectedId = posterSelect.value) {
        const version = ++studioVersion;

        setStatus(studioStatus, "Sedang memuat Creator Studio...");

        studioGrid.replaceChildren();

        try {
            const items = await FP.getAllMedia(
                "/creator/media",
                {},
                true
            );

            if (version !== studioVersion) return;

            const defaultOption = document.createElement("option");

            defaultOption.value = "";
            defaultOption.textContent = "Pilih konten";

            posterSelect.replaceChildren(defaultOption);

            items.forEach((media) => {
                // Mengisi pilihan konten untuk upload poster
                const option = document.createElement("option");

                option.value = media.id;
                option.textContent = media.title;

                posterSelect.append(option);

                // Menambahkan tombol hapus pada kartu Creator Studio
                const card = FP.createMediaCard(media, [
                    {
                        label: "Hapus Konten",
                        className: "fp-btn fp-danger",

                        onClick: (button) => {
                            deleteMedia(media.id, button);
                        }
                    }
                ]);

                studioGrid.append(card);
            });

            posterSelect.value = String(selectedId || "");

            // Jika ID sudah tidak tersedia, kembali ke pilihan awal
            if (posterSelect.selectedIndex === -1) {
                posterSelect.value = "";
            }

            setStatus(
                studioStatus,
                items.length
                    ? `${items.length} konten berhasil dimuat.`
                    : "Belum ada konten."
            );

        } catch (error) {
            if (version === studioVersion) {
                setStatus(studioStatus, error.message, true);
            }
        }
    }

    // ==========================================
    // 8. POST tambah konten
    // ==========================================

    bindForm(mediaForm, async (form, feedback) => {
        const data = Object.fromEntries(
            new FormData(form).entries()
        );

        const result = await FP.apiFetch("/creator/media", {
            method: "POST",
            protectedRoute: true,

            body: {
                title: data.title,
                type: data.type,
                genre: data.genre,
                description: data.description || null,
                release_year: data.release_year || null
            }
        });

        form.reset();

        setStatus(
            feedback,
            "Konten berhasil ditambahkan. Silakan upload poster."
        );

        // Konten baru otomatis terpilih pada form upload
        await loadStudio(result.data.id);
    });

    // ==========================================
    // 9. Upload poster menggunakan FormData
    // ==========================================

    bindForm(posterForm, async (form, feedback) => {
        const mediaId = posterSelect.value;

        if (!mediaId) {
            const error = new Error("Pilih konten terlebih dahulu.");

            error.errors = {
                media_id: ["Konten wajib dipilih."]
            };

            throw error;
        }

        // Mengambil file secara langsung dari form
        const formData = new FormData(form);

        // ID digunakan dalam endpoint, bukan sebagai field upload
        formData.delete("media_id");

        await FP.apiFetch(
            `/creator/media/${encodeURIComponent(mediaId)}/poster`,
            {
                method: "POST",
                body: formData,
                protectedRoute: true
            }
        );

        form.reset();

        setStatus(feedback, "Poster berhasil diunggah.");

        // Mengambil data terbaru, termasuk poster_url dari API
        await loadStudio(mediaId);
    });

    // ==========================================
    // 10. DELETE konten dengan konfirmasi
    // ==========================================

    async function deleteMedia(id, button) {
        if (button.disabled) return;

        const confirmed = window.confirm(
            "Apakah kamu yakin ingin menghapus konten ini?"
        );

        if (!confirmed) return;

        button.disabled = true;
        button.textContent = "Menghapus...";

        setStatus(studioStatus, "Sedang menghapus konten...");

        try {
            await FP.apiFetch(
                `/creator/media/${encodeURIComponent(id)}`,
                {
                    method: "DELETE",
                    protectedRoute: true
                }
            );

            // Memperbarui daftar tanpa reload manual
            await loadStudio();

        } catch (error) {
            setStatus(studioStatus, error.message, true);
        } finally {
            button.disabled = false;
            button.textContent = "Hapus Konten";
        }
    }

    // ==========================================
    // 11. Route Guard Creator Studio
    // ==========================================

    async function renderRoute() {
        const currentVersion = ++routeVersion;
        const route = window.location.hash || "#home";

        updateNavbar();
        showNotice();

        const isLogin = route === "#login";
        const isRegister = route === "#register";
        const isCreator = route === "#creator-studio";

        homeView.hidden = isLogin || isRegister || isCreator;
        loginView.hidden = !isLogin;
        registerView.hidden = !isRegister;
        creatorView.hidden = !isCreator;

        // Halaman biasa
        if (!isLogin && !isRegister && !isCreator) {
            await loadHome();
            return;
        }

        window.scrollTo(0, 0);

        if (!isCreator) return;

        studioPanel.hidden = true;

        // Guard 1: belum login
        if (!FP.getToken()) {
            creatorView.hidden = true;

            FP.navigate(
                "#login",
                "Silakan login untuk mengakses Creator Studio."
            );

            return;
        }

        // Guard 2: role bukan creator
        if (FP.getRole() !== "creator") {
            creatorView.hidden = true;

            FP.navigate(
                "#login",
                "Creator Studio hanya dapat diakses oleh akun creator."
            );

            return;
        }

        // Guard 3: verifikasi role dan token terhadap backend
        setStatus(studioStatus, "Memeriksa sesi pengguna...");

        try {
            const result = await FP.apiFetch("/auth/me", {
                protectedRoute: true
            });

            if (currentVersion !== routeVersion) return;

            FP.saveUser(result.user);

            updateNavbar();

            if (result.user.role !== "creator") {
                creatorView.hidden = true;

                FP.navigate(
                    "#login",
                    "Akses ditolak. Akun bukan creator."
                );

                return;
            }

            studioPanel.hidden = false;

            await loadStudio();

        } catch (error) {
            if (currentVersion === routeVersion) {
                setStatus(studioStatus, error.message, true);
            }
        }
    }

    // ==========================================
    // 12. Contact Form dari project sebelumnya
    // ==========================================

    const contactForm = $("#contact-form");
    const contactFeedback = $("#contact-feedback");

    if (contactForm && contactFeedback) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const name = $("#nama").value.trim();
            const email = $("#email").value.trim();
            const message = $("#pesan").value.trim();

            if (!name || !email || !message) {
                contactFeedback.textContent =
                    "Lengkapi semua kolom terlebih dahulu.";

                contactFeedback.classList.remove("hidden", "text-emerald-700");
                contactFeedback.classList.add("text-red-600");

                return;
            }

            contactFeedback.textContent =
                `Terima kasih, ${name}! Form berhasil divalidasi. Pesan belum dikirim ke server.`;

            contactFeedback.classList.remove("hidden", "text-red-600");
            contactFeedback.classList.add("text-emerald-700");

            contactForm.reset();
        });
    }

    // ==========================================
    // 13. Event navigasi
    // ==========================================

    window.addEventListener("hashchange", renderRoute);

    window.addEventListener("flipplay:notice", () => {
        updateNavbar();
        showNotice();
    });

    renderRoute();

})();