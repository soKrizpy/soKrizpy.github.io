// =========================
// SHARED ARCADE GAME RENDERER
// =========================

// Memilih nama yang akan ditampilkan di layar game.
// Jika biodata kosong, fallbackName akan dipakai agar teks tetap natural.
function formatPlayerName(name, fallbackName) {
  const trimmedName = String(name || "").trim();
  return trimmedName || fallbackName;
}

// Renderer umum untuk semua game berbasis MakeCode Arcade.
// File game per topik hanya perlu mengirim konfigurasi judul, teks, dan URL game.
export function renderArcadeGame(app, state, onComplete, config) {
  const {
    title,
    description,
    fallbackName = "Pemain",
    startLabel = "MULAI SIMULASI",
    finishLabel = "Lanjut ke Post-Test",
    gameUrl,
  } = config;

  let startTime = 0;
  let interval = null;
  let frameLoaded = false;
  let gameRevealed = false;

  app.innerHTML = `
    <section class="panel fade-in">
      <div class="game-header game-header-bar">
        <div>
          <h2>${title}</h2>
          <p>Halo <strong>${formatPlayerName(state.userName, fallbackName)}</strong>, ${description}</p>
        </div>
        <div id="liveTimer" class="game-live-timer">Waktu: 00:00</div>
      </div>

      <div class="game-box arcade-game-box" id="gameBox">
        <div class="game-overlay" id="overlay">
          <button class="btn-start-game" id="startGameBtn" type="button">${startLabel}</button>
          <div class="loading-text" id="loadingText">Tekan mulai untuk memuat simulasi.</div>
        </div>

        <iframe
          id="gameIframe"
          data-src="${gameUrl}"
          title="${title}"
          frameborder="0"
          sandbox="allow-popups allow-forms allow-scripts allow-same-origin"
          allowfullscreen>
        </iframe>
      </div>

      <div class="spacer"></div>
      <button class="btn btn-primary game-finish-btn" id="finishGame" type="button">${finishLabel}</button>
    </section>
  `;

  const overlay = app.querySelector("#overlay");
  const startBtn = app.querySelector("#startGameBtn");
  const finishBtn = app.querySelector("#finishGame");
  const timerDiv = app.querySelector("#liveTimer");
  const iframe = app.querySelector("#gameIframe");
  const loadingText = app.querySelector("#loadingText");

  // Menghitung durasi bermain sejak simulasi benar-benar dibuka.
  function startCounting() {
    startTime = Date.now();
    interval = setInterval(() => {
      const delta = Math.floor((Date.now() - startTime) / 1000);
      const minutes = String(Math.floor(delta / 60)).padStart(2, "0");
      const seconds = String(delta % 60).padStart(2, "0");
      timerDiv.textContent = `Waktu: ${minutes}:${seconds}`;
    }, 1000);
  }

  // Membuka overlay setelah iframe siap, lalu menampilkan tombol lanjut.
  function revealGame() {
    if (gameRevealed) {
      return;
    }

    gameRevealed = true;
    overlay.style.opacity = "0";
    setTimeout(() => {
      overlay.style.display = "none";
      finishBtn.classList.add("is-visible");
    }, 350);
    startCounting();
  }

  // Event load dipakai agar overlay biru baru hilang saat game siap tampil.
  iframe.addEventListener("load", () => {
    frameLoaded = true;
    loadingText.textContent = "Simulasi siap dimainkan.";
    revealGame();
  });

  // Tombol mulai baru mengisi src iframe agar proses loading terasa lebih terkontrol.
  startBtn.addEventListener("click", () => {
    startBtn.disabled = true;
    startBtn.textContent = "MEMUAT...";
    overlay.classList.add("game-overlay-loading");
    loadingText.textContent = "Memuat simulasi. Tunggu sebentar...";

    if (!iframe.src) {
      iframe.src = iframe.dataset.src;
    }

    setTimeout(() => {
      if (!frameLoaded) {
        loadingText.textContent = "Simulasi sedang dipersiapkan. Tetap tunggu hingga layar permainan terbuka penuh.";
      }
    }, 2500);
  });

  // Saat game selesai, durasi disimpan ke state lalu alur lanjut ke post-test.
  finishBtn.addEventListener("click", () => {
    if (interval) {
      clearInterval(interval);
      state.gameDuration = Math.floor((Date.now() - startTime) / 1000);
    }
    onComplete();
  });
}
