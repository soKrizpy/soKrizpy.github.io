import {
  buildProgressDashboard,
  getTopicProgress,
  hasCompleteProfile,
  resetState,
  savePlayerProfile,
  state,
  updateTopicProgress,
} from "./state.js";
import { renderHome, renderLockedLanding, renderProfileGate } from "./video.js";
import { renderQuiz } from "./quiz.js";
import { startGame } from "./game.js";
import { getGradeDetails, renderResult } from "./result.js";
import {
  escapeHtml,
  formatDuration,
  formatScoreChange,
  formatTopicLabel,
} from "./utils.js";

const app = document.getElementById("app");

// =========================
// FLOW HELPERS
// =========================

// Helper umum untuk menjalankan pre-test atau post-test.
// Dengan satu fungsi ini, alur quiz tetap konsisten dan lebih mudah diikuti.
function startQuiz(stage, title, scoreKey, onComplete) {
  state.currentStage = stage;
  renderQuiz(app, title, scoreKey, state, onComplete, state.currentTopic);
}

// Memulai pre-test untuk topik yang sedang aktif.
function startPreTest() {
  startQuiz("pretest", "Pre-Test", "preTestScore", startGameFlow);
}

// Berpindah dari pre-test ke layar game.
function startGameFlow() {
  state.currentStage = "game";
  startGame(app, state, startPostTest);
}

// Memulai post-test setelah game selesai.
function startPostTest() {
  startQuiz("posttest", "Post-Test", "postTestScore", showResult);
}

// Menyimpan hasil topik yang baru selesai ke progress dashboard.
function persistCurrentTopicResult() {
  const gradeDetails = getGradeDetails(state.preTestScore, state.postTestScore);

  updateTopicProgress(state.currentTopic, {
    preTestScore: state.preTestScore,
    postTestScore: state.postTestScore,
    grade: gradeDetails.grade,
    gradeTitle: gradeDetails.title,
    recommendation: gradeDetails.recommendation,
    duration: state.gameDuration,
    improvement: gradeDetails.improvement,
  });
}

// Menampilkan mini report hasil satu topik.
function showResult() {
  state.currentStage = "result";
  persistCurrentTopicResult();
  renderResult(app, state, restartApp);
}

// Mengembalikan aplikasi ke home setelah result selesai dilihat.
function restartApp() {
  resetState();
  initApp();
}

// Shortcut kembali ke landing page.
function goHome() {
  state.currentStage = "home";
  initApp();
}

// =========================
// HTML BUILDERS
// =========================

// Membangun kartu biodata pemain yang dipakai pada halaman pemilihan topik.
function buildPlayerIdentityHtml() {
  return `
    <div class="identity-card">
      <div class="identity-row">
        <span>Nama lengkap</span>
        <strong>${escapeHtml(state.userName)}</strong>
      </div>
      <div class="identity-row">
        <span>Kelas</span>
        <strong>${escapeHtml(state.userClass)}</strong>
      </div>
      <div class="identity-row">
        <span>Sekolah</span>
        <strong>${escapeHtml(state.userSchool)}</strong>
      </div>
    </div>
  `;
}

// Menampilkan riwayat topik jika topik tersebut pernah selesai sebelumnya.
// Jika belum pernah dimainkan, yang ditampilkan hanya catatan singkat.
function buildTopicHistoryHtml(topicProgress) {
  if (!topicProgress.completed) {
    return `
      <div class="selection-note">
        Biodata di atas akan otomatis dipakai untuk semua tahapan dalam topik ini.
      </div>
    `;
  }

  const duration = formatDuration(topicProgress.duration || 0);

  return `
    <div class="topic-history-card">
      <div class="topic-history-head">
        <div>
          <p class="eyebrow">Riwayat Topik</p>
          <h3>Topik ini sudah pernah diselesaikan</h3>
        </div>
        <div class="topic-history-grade">${topicProgress.grade}</div>
      </div>
      <div class="topic-history-grid">
        <div><span>Pre-Test</span><strong>${topicProgress.preTestScore}</strong></div>
        <div><span>Post-Test</span><strong>${topicProgress.postTestScore}</strong></div>
        <div><span>Durasi</span><strong>${duration.summary}</strong></div>
        <div><span>Perubahan</span><strong>${formatScoreChange(topicProgress.improvement)}</strong></div>
      </div>
      <p class="selection-note">Jika topik diulang, hasil sebelumnya akan diperbarui dengan hasil terbaru.</p>
    </div>
  `;
}

// Membuka modal edit biodata dari layar mana pun.
function openProfileEditor(onCancel) {
  showProfileGate({ onCancel });
}

// =========================
// SCREEN RENDERERS
// =========================

// Menampilkan modal biodata dan menghubungkan hasil submit ke state utama.
function showProfileGate(options = {}) {
  state.currentStage = "profileGate";
  renderProfileGate(
    app,
    state,
    (profile) => {
      savePlayerProfile(profile, {
        resetProgress: Boolean(options.onCancel),
      });
      initApp();
    },
    options,
  );
}

// Menampilkan layar pengantar untuk satu topik sebelum pre-test dimulai.
function renderGameSelection(topic) {
  state.currentTopic = topic;
  state.currentStage = "gameSelection";
  const existingTopicProgress = getTopicProgress(topic);

  app.innerHTML = `
    <section class="panel fade-in selection-panel">
      <div class="selection-header">
        <div>
          <p class="eyebrow">Alur Simulasi</p>
          <h2>${formatTopicLabel(topic)}</h2>
          <p>Mulai dari pre-test, lanjut simulasi, lalu selesaikan post-test untuk melihat hasil akhir pemain.</p>
        </div>
        <button class="btn btn-option btn-pill" id="editProfileBtn" type="button">Ubah Biodata</button>
      </div>

      ${buildPlayerIdentityHtml()}

      ${buildTopicHistoryHtml(existingTopicProgress)}

      <div class="selection-actions">
        <button class="btn btn-primary btn-pill" id="startPreTestBtn" type="button">${existingTopicProgress.completed ? "Ulangi Topik" : "Mulai Pre-Test"}</button>
        <button class="btn btn-option btn-pill" id="backHomeBtn" type="button">Kembali ke Landing Page</button>
      </div>
    </section>
  `;

  app.querySelector("#startPreTestBtn").addEventListener("click", startPreTest);
  app.querySelector("#backHomeBtn").addEventListener("click", goHome);
  app.querySelector("#editProfileBtn").addEventListener("click", () => {
    openProfileEditor(() => renderGameSelection(topic));
  });
}

// Titik render utama aplikasi.
// Fungsi ini menentukan apakah user harus isi biodata dulu atau langsung masuk ke home.
function initApp() {
  if (!hasCompleteProfile()) {
    renderLockedLanding(app);
    showProfileGate();
    return;
  }

  state.currentStage = "home";
  renderHome(
    app,
    renderGameSelection,
    state,
    () => {
      openProfileEditor(initApp);
    },
    buildProgressDashboard(),
  );
}

// =========================
// APP START
// =========================

// Menjalankan aplikasi saat file pertama kali dimuat oleh browser.
initApp();
