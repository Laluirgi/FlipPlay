// ==================================================
// FLIPPLAY - MODUL 6
// Integrasi katalog kategori dengan Laravel REST API
// ==================================================

(() => {

    const FP = window.FlipPlay;

    const category = document.body.dataset.category;

  // Nama kategori untuk tampilan frontend
  const labels = {
      anime: "Anime",
      drama: "Drama",
      manga: "Manga",
      "light-novel": "Light Novel"
  };

  const label = labels[category] || "Media";

  // Menyesuaikan judul halaman
  document.title = `${label} — FlipPlay`;

  document.querySelector("#catalog-title").textContent =
      `${label}`;

  document.querySelector("#catalog-subtitle").textContent =
      `Jelajahi katalog ${label.toLowerCase()} dan temukan cerita sesuai mood kamu.`;

  // Menyesuaikan search bar
  document.querySelector("#catalog-search-label").textContent =
      `Cari ${label}`;

  document.querySelector("#catalog-search").placeholder =
      `Masukkan judul ${label.toLowerCase()}...`;

  // Menandai halaman kategori yang aktif
  document.querySelectorAll("[data-nav-category]").forEach((link) => {

      if (link.dataset.navCategory === category) {
          link.setAttribute("aria-current", "page");
      }

  });

  // Menampilkan nama pengguna yang login
  const account = document.querySelector("#catalog-user");

  if (FP.getToken()) {

      account.hidden = false;

      account.textContent =
          localStorage.getItem("userName") || "Pengguna";

  }

    const type = category === "light-novel"
        ? "light_novel"
        : category;

    const searchInput = document.querySelector("#catalog-search");
    const grid = document.querySelector("#catalog-grid");

    const loadingState = document.querySelector("#loading-state");
    const errorState = document.querySelector("#error-state");
    const errorMessage = document.querySelector("#error-message");
    const retryButton = document.querySelector("#retry-button");
    const emptyState = document.querySelector("#empty-state");
    const resultCount = document.querySelector("#result-count");

    const auraButtons = document.querySelectorAll(".aura-btn");

    let items = [];
    let selectedAura = "all";

    // Menu berdasarkan role pengguna
    const studioLink = document.querySelector("#catalog-studio");
    const loginLink = document.querySelector("#catalog-login");

    if (studioLink) {
        studioLink.hidden =
            !FP.getToken() || FP.getRole() !== "creator";
    }

    if (loginLink) {
        loginLink.hidden = Boolean(FP.getToken());
    }

    // Filter berdasarkan genre
    function matchesAura(item) {
        const genres = String(item.genre || "").toLowerCase();

        if (selectedAura === "energy") {
            return [
                "action",
                "adventure",
                "sports",
                "thriller"
            ].some((genre) => genres.includes(genre));
        }

        if (selectedAura === "melancholy") {
            return [
                "drama",
                "romance",
                "psychological"
            ].some((genre) => genres.includes(genre));
        }

        return true;
    }

    // Pencarian dan rendering katalog
    function renderItems() {
        const keyword = searchInput.value.trim().toLowerCase();

        const filtered = items.filter((item) => {
            const title = String(item.title || "").toLowerCase();

            return title.includes(keyword) && matchesAura(item);
        });

        resultCount.textContent =
            `Menampilkan ${filtered.length} dari ${items.length} konten`;

        emptyState.classList.toggle(
            "hidden",
            filtered.length !== 0
        );

        document.querySelector("#empty-title").textContent =
            items.length
                ? "Tidak ada hasil yang cocok"
                : `Belum ada konten ${label}`;

        document.querySelector("#empty-copy").textContent =
            items.length
                ? "Coba kata kunci atau filter Aura lain."
                : "Konten akan muncul setelah ditambahkan melalui Creator Studio.";

        grid.replaceChildren();

        filtered.forEach((item) => {

            grid.append(
                FP.createMediaCard(item, [
                    FP.ratingAction(item)
                ])
            );

        });
    }

    // Mengambil data dari Laravel
    async function fetchCatalog() {
        loadingState.classList.remove("hidden");
        errorState.classList.add("hidden");
        emptyState.classList.add("hidden");

        grid.replaceChildren();

        resultCount.textContent = "Sedang memuat data...";
        retryButton.disabled = true;
        searchInput.disabled = true;

        try {
            items = await FP.getAllMedia("/media", {
                type: type
            });

            renderItems();

        } catch (error) {
            items = [];

            errorState.classList.remove("hidden");
            errorMessage.textContent = error.message;

            resultCount.textContent =
                "Data katalog gagal dimuat.";

        } finally {
            loadingState.classList.add("hidden");

            retryButton.disabled = false;
            searchInput.disabled = false;
        }
    }

    // Pencarian secara real-time
    searchInput.addEventListener("input", () => {

    if (
        loadingState.classList.contains("hidden") &&
        errorState.classList.contains("hidden")
    ) {
        renderItems();
    }

  });

    // Pengaturan filter Aura
    auraButtons.forEach((button) => {

        // Database Laravel belum memiliki jumlah episode.
        // Binge Mode tidak digunakan untuk sementara.
        if (button.dataset.aura === "binge") {
            button.hidden = true;
            return;
        }

        button.addEventListener("click", () => {
            selectedAura = button.dataset.aura;

            auraButtons.forEach((item) => {
                const active = item === button;

                item.setAttribute(
                    "aria-pressed",
                    String(active)
                );

                item.classList.toggle("bg-indigo-600", active);
                item.classList.toggle("text-white", active);
                item.classList.toggle("border-indigo-600", active);
                item.classList.toggle("bg-white", !active);
            });

            if (loadingState.classList.contains("hidden") &&
                errorState.classList.contains("hidden")) {
                renderItems();
            }
        });
    });

    // Retry ketika gagal mengambil data
    retryButton.addEventListener("click", fetchCatalog);

    fetchCatalog();

})();