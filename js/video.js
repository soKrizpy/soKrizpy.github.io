import { downloadProgressSummaryImage } from "./result.js";
import { escapeHtml, formatDuration, formatTopicLabel } from "./utils.js";

// =========================
// CONSTANTS
// =========================

const PROFILE_MODAL_ID = "profileModalBackdrop";

const videoIds = {
  kebakaran: "9mzafP46TAY",
  gempa: "dUBzPCNXy6U",
  luka: "BQg8xxi8O54",
  tersedak: "JeY5Q9pp4lQ",
};

const topicDescriptions = {
  kebakaran: "Belajar mengenali sumber api dan langkah evakuasi yang aman.",
  gempa: "Latih reaksi cepat saat gempa dengan langkah perlindungan diri.",
  luka: "Pahami tindakan pertama saat terjadi luka bakar ringan maupun berat.",
  tersedak: "Kenali respons awal saat seseorang mengalami tersedak.",
};

const topicSummaryThemes = {
  gempa: {
    accent: "#2a6fb0",
    soft: "#eef5ff",
    strong: "#d7e7fb",
  },
  kebakaran: {
    accent: "#db6a2e",
    soft: "#fff1e7",
    strong: "#ffd9c2",
  },
  luka: {
    accent: "#c08a17",
    soft: "#fff8e3",
    strong: "#f7e1a0",
  },
  tersedak: {
    accent: "#157a74",
    soft: "#e9f8f6",
    strong: "#c9ebe7",
  },
};

// =========================
// SMALL HELPERS
// =========================

// Mengambil warna identitas untuk setiap topik di progress summary.
function getTopicSummaryTheme(topic) {
  return (
    topicSummaryThemes[topic] || {
      accent: "#1f6fb2",
      soft: "#eef5ff",
      strong: "#d7e7fb",
    }
  );
}

// Membuat embed YouTube awal saat landing page pertama kali dibuka.
function getVideoEmbed(topic) {
  const id = videoIds[topic];
  if (!id) return "";

  return `
    <iframe
      class="video-frame"
      src="https://www.youtube.com/embed/${id}"
      title="Video edukasi ${formatTopicLabel(topic)}"
      allowfullscreen>
    </iframe>
  `;
}

// Mengganti video yang tampil saat user memilih topik berbeda.
function showVideo(videoContainer, topic) {
  videoContainer.innerHTML = `<div class="video-fallback">Memuat video...</div>`;
  const iframe = document.createElement("iframe");
  iframe.className = "video-frame";
  iframe.src = `https://www.youtube.com/embed/${videoIds[topic]}`;
  iframe.title = `Video edukasi ${formatTopicLabel(topic)}`;
  iframe.allowFullscreen = true;
  videoContainer.innerHTML = "";
  videoContainer.appendChild(iframe);
}

// Menutup modal biodata lama agar tidak ada modal ganda di halaman.
function removeExistingProfileModal() {
  const existingModal = document.getElementById(PROFILE_MODAL_ID);
  if (existingModal) {
    existingModal.remove();
    document.body.classList.remove("modal-open");
  }
}

// Label status sederhana untuk kartu learning path.
function getTopicStatusLabel(topicProgress) {
  if (topicProgress.completed) {
    return "Selesai";
  }

  return "Belum Mulai";
}

// =========================
// HTML BUILDERS
// =========================

// Membangun blok progress summary pada landing page.
// Jika semua topik belum selesai, bagian ini menampilkan versi terkunci.
function buildProgressSummaryHtml(dashboard) {
  if (!dashboard.allCompleted) {
    return `
      <div class="summary-locked">
        <p class="eyebrow">Progress Summary</p>
        <h3>Ringkasan keseluruhan akan terbuka setelah 4 topik selesai</h3>
        <p>${dashboard.overallSummary}</p>
      </div>
    `;
  }

  return `
    <div class="section-heading section-heading-tight">
      <div>
        <p class="eyebrow">Progress Summary</p>
        <h3>${dashboard.overallTitle}</h3>
      </div>
      <div class="summary-header-actions">
        <button class="btn btn-primary btn-pill" id="downloadProgressSummaryBtn" type="button">Unduh Progress Summary</button>
      </div>
    </div>

    <div class="summary-metrics">
      <div class="summary-metric">
        <span>Rata-rata Pre-Test</span>
        <strong>${dashboard.averagePre}</strong>
      </div>
      <div class="summary-metric">
        <span>Rata-rata Post-Test</span>
        <strong>${dashboard.averagePost}</strong>
      </div>
      <div class="summary-metric">
        <span>Rata-rata Perubahan</span>
        <strong>${dashboard.averageGain >= 0 ? `+${dashboard.averageGain}` : dashboard.averageGain}</strong>
      </div>
      <div class="summary-metric">
        <span>Topik Terkuat</span>
        <strong>${dashboard.strongestTopic ? dashboard.strongestTopic.topicLabel : "-"}</strong>
      </div>
    </div>

    <div class="summary-topic-list">
      ${dashboard.topics
        .map((topic) => {
          const duration = formatDuration(topic.duration || 0);
          const theme = getTopicSummaryTheme(topic.topic);
          const improvementLabel =
            topic.improvement > 0 ? `+${topic.improvement}` : topic.improvement;

          return `
            <article
              class="summary-topic-card"
              style="--topic-accent: ${theme.accent}; --topic-soft: ${theme.soft}; --topic-strong: ${theme.strong};"
            >
              <div class="summary-topic-head">
                <div class="summary-topic-heading">
                  <span class="summary-topic-pill">${escapeHtml(topic.topicLabel)}</span>
                  <h4>${escapeHtml(topic.gradeTitle || "Progres Topik")}</h4>
                </div>
                <div class="summary-topic-grade-wrap">
                  <span class="summary-topic-grade-label">Grade</span>
                  <div class="summary-topic-grade">${escapeHtml(topic.grade)}</div>
                </div>
              </div>

              <div class="summary-topic-stats">
                <div><span>Pre</span><strong>${topic.preTestScore}</strong></div>
                <div><span>Post</span><strong>${topic.postTestScore}</strong></div>
                <div><span>Durasi</span><strong>${duration.summary}</strong></div>
                <div><span>Perubahan</span><strong>${improvementLabel}</strong></div>
              </div>

              <div class="summary-topic-note">
                <span class="summary-topic-note-label">Tindak lanjut</span>
                <p>${escapeHtml(topic.recommendation)}</p>
              </div>
            </article>
          `;
        })
        .join("")}
    </div>

    <div class="overall-summary-card">
      <div>
        <p class="eyebrow">Ringkasan Capaian Keseluruhan</p>
        <h3>${dashboard.overallTitle}</h3>
      </div>
      <p>${dashboard.overallSummary}</p>
      <p><strong>Rekomendasi keseluruhan:</strong> ${dashboard.overallRecommendation}</p>
    </div>
  `;
}

// =========================
// PUBLIC RENDERERS
// =========================

// Merender landing page utama setelah biodata tersedia.
// Halaman ini berisi video edukasi, learning path, dan progress summary.
export function renderHome(app, onCardClick, state, onEditProfile, dashboard) {
  const selectedTopic = state.currentTopic || "gempa";

  app.innerHTML = `
    <section class="panel fade-in">
      <div class="home-hero">
        <div class="hero-copy">
          <p class="eyebrow">Platform Simulasi</p>
          <h2>Selamat Datang di DISADA</h2>
          <p>Pelajari cara menghadapi situasi darurat melalui video edukasi, pre-test, game interaktif, dan post-test dalam satu alur belajar.</p>
        </div>
        <div class="profile-badge profile-badge-wide">
          <p class="profile-badge-title">Biodata Siswa</p>
          <h3>${escapeHtml(state.userName)}</h3>
          <p>${escapeHtml(state.userClass)}<br>${escapeHtml(state.userSchool)}</p>
          <div class="profile-progress">
            <div class="profile-progress-head">
              <span>Learning Path</span>
              <strong>${dashboard.completedCount}/${dashboard.totalCount} Topik</strong>
            </div>
            <div class="progress-meter">
              <span style="width:${dashboard.completionPercent}%;"></span>
            </div>
            <small>${dashboard.allCompleted ? "Semua topik sudah selesai. Progress summary terbuka penuh." : "Selesaikan topik satu per satu untuk membuka progress summary lengkap."}</small>
          </div>
          <button class="btn btn-option btn-pill" id="editProfileBtn" type="button">Ubah Biodata</button>
        </div>
      </div>

      <div class="section-heading">
        <div class="section-heading-copy">
          <p class="eyebrow">Tahap Belajar</p>
          <h3>1. Tonton video edukasi</h3>
          <p class="section-support section-support-inline">Pilih topik untuk melihat video pembuka yang sesuai.</p>
        </div>
      </div>

      <div class="video-buttons-container">
        <button class="btn-topic" data-topic="kebakaran" type="button">Kebakaran</button>
        <button class="btn-topic" data-topic="gempa" type="button">Gempa</button>
        <button class="btn-topic" data-topic="luka" type="button">Luka Bakar</button>
        <button class="btn-topic" data-topic="tersedak" type="button">Tersedak</button>
      </div>

      <div id="videoContainer" class="video-box show">
        ${getVideoEmbed(selectedTopic)}
      </div>

      <div class="section-heading section-heading-tight">
        <div class="section-heading-copy">
          <p class="eyebrow">Tahap Belajar</p>
          <h3>2. Learning Path Simulasi</h3>
          <p class="section-support section-support-inline">Setiap topik memiliki alur pre-test, simulasi, post-test, dan mini report sebelum lanjut ke topik berikutnya.</p>
        </div>
      </div>

      <div class="game-cards">
        ${dashboard.topics
          .map(
            (topic) => `
              <div class="card ${topic.completed ? "card-completed" : ""}" data-topic="${topic.topic}">
                <div class="card-topline">
                  <span class="card-status ${topic.completed ? "status-done" : "status-pending"}">${getTopicStatusLabel(topic)}</span>
                  ${topic.completed ? `<span class="card-grade">Grade ${topic.grade}</span>` : ""}
                </div>
                <h3>Game ${topic.topicLabel}</h3>
                <p>${topicDescriptions[topic.topic]}</p>
                ${
                  topic.completed
                    ? `<div class="card-progress-mini"><span>Pre ${topic.preTestScore}</span><span>Post ${topic.postTestScore}</span><span>${topic.improvement > 0 ? `+${topic.improvement}` : topic.improvement}</span></div>`
                    : ""
                }
                <span class="card-action">${topic.completed ? "Lihat / ulang topik" : "Mulai topik"}</span>
              </div>
            `,
          )
          .join("")}
      </div>

      ${buildProgressSummaryHtml(dashboard)}
    </section>
  `;

  const editProfileBtn = app.querySelector("#editProfileBtn");
  const downloadSummaryBtn = app.querySelector("#downloadProgressSummaryBtn");
  if (editProfileBtn && onEditProfile) {
    editProfileBtn.addEventListener("click", onEditProfile);
  }
  if (downloadSummaryBtn && dashboard.allCompleted) {
    downloadSummaryBtn.addEventListener("click", () => {
      downloadProgressSummaryImage(
        {
          userName: state.userName,
          userClass: state.userClass,
          userSchool: state.userSchool,
        },
        dashboard,
      );
    });
  }

  const buttons = app.querySelectorAll(".video-buttons-container .btn-topic");
  const videoContainer = app.querySelector("#videoContainer");
  const cards = app.querySelectorAll(".game-cards .card");

  // Menandai tombol topik aktif dan mengganti video pembuka.
  function updateActiveVideo(topic) {
    buttons.forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.topic === topic),
    );
    showVideo(videoContainer, topic);
  }

  // Menandai kartu simulasi yang sedang dipilih user.
  function updateActiveCard(topic) {
    cards.forEach((card) =>
      card.classList.toggle("active", card.dataset.topic === topic),
    );
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.currentTopic = btn.dataset.topic;
      updateActiveVideo(state.currentTopic);
      updateActiveCard(state.currentTopic);
    });
  });

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const topic = card.dataset.topic;
      state.currentTopic = topic;
      updateActiveCard(topic);
      onCardClick(topic);
    });
  });

  updateActiveVideo(selectedTopic);
  updateActiveCard(selectedTopic);
}

// Merender landing page terkunci sebelum biodata diisi.
export function renderLockedLanding(app) {
  app.innerHTML = `
    <section class="panel fade-in locked-home">
      <div class="home-hero">
        <div class="hero-copy">
          <p class="eyebrow">Akses DISADA</p>
          <h2>Masuk lewat biodata pemain</h2>
          <p>Isi biodata melalui pop-up untuk membuka seluruh rangkaian video edukasi, pre-test, simulasi, post-test, dan progress report.</p>
        </div>
        <div class="locked-badge">
          <span>Siap belajar</span>
          <strong>4 topik simulasi</strong>
        </div>
      </div>

      <div class="locked-grid">
        <div class="locked-card">
          <h3>Video Edukasi</h3>
          <p>Pengantar materi untuk setiap topik.</p>
        </div>
        <div class="locked-card">
          <h3>Pre-Test</h3>
          <p>Ukur pemahaman awal pemain.</p>
        </div>
        <div class="locked-card">
          <h3>Simulasi</h3>
          <p>Latihan interaktif berbasis game.</p>
        </div>
        <div class="locked-card">
          <h3>Progress Summary</h3>
          <p>Lihat ringkasan 4 topik setelah seluruh learning path selesai.</p>
        </div>
      </div>
    </section>
  `;
}

// =========================
// PROFILE MODAL
// =========================

// Merender modal biodata.
// Modal ini dipakai saat pertama masuk dan saat user menekan tombol "Ubah Biodata".
export function renderProfileGate(app, state, onSubmit, options = {}) {
  const { onCancel = null } = options;

  removeExistingProfileModal();

  const modal = document.createElement("div");
  modal.id = PROFILE_MODAL_ID;
  modal.className = "profile-modal-backdrop";
  modal.innerHTML = `
    <div class="profile-modal" role="dialog" aria-modal="true" aria-labelledby="profileModalTitle">
      <div class="profile-modal-header">
        <div>
          <p class="eyebrow">Biodata Pemain</p>
          <h2 id="profileModalTitle">Lengkapi data sekali saja</h2>
          <p>Nama lengkap, kelas, dan sekolah akan otomatis dipakai di seluruh alur DISADA.</p>
          ${
            onCancel
              ? '<p class="profile-modal-note">Menyimpan biodata baru akan mereset seluruh progress pada perangkat ini.</p>'
              : ""
          }
        </div>
        ${
          onCancel
            ? '<button class="profile-modal-close" id="closeProfileModal" type="button" aria-label="Tutup pop-up">&times;</button>'
            : ""
        }
      </div>

      <form id="profileForm" class="profile-form profile-form-modal">
        <label class="field field-full">
          <span>Nama lengkap</span>
          <input
            id="fullNameInput"
            class="form-control"
            name="fullName"
            type="text"
            value="${escapeHtml(state.userName)}"
            placeholder="Contoh: Budi Santoso"
            autocomplete="name"
            required
          >
        </label>

        <label class="field">
          <span>Kelas</span>
          <input
            class="form-control"
            name="className"
            type="text"
            value="${escapeHtml(state.userClass)}"
            placeholder="Contoh: 8A"
            autocomplete="organization-title"
            required
          >
        </label>

        <label class="field">
          <span>Sekolah</span>
          <input
            class="form-control"
            name="schoolName"
            type="text"
            value="${escapeHtml(state.userSchool)}"
            placeholder="Contoh: SMP Negeri 1"
            autocomplete="organization"
            required
          >
        </label>

        <p class="form-error field-full" id="profileError" hidden>Lengkapi semua biodata sebelum melanjutkan.</p>

        <div class="hero-actions field-full">
          <button class="btn btn-primary btn-pill" type="submit">Simpan Biodata</button>
          ${
            onCancel
              ? '<button class="btn btn-option btn-pill" id="cancelProfileBtn" type="button">Batal</button>'
              : ""
          }
        </div>
      </form>
    </div>
  `;

  // Menutup modal dan mengembalikan scroll body seperti semula.
  const closeModal = () => {
    modal.remove();
    document.body.classList.remove("modal-open");
  };

  document.body.classList.add("modal-open");
  document.body.appendChild(modal);

  const form = modal.querySelector("#profileForm");
  const fullNameInput = modal.querySelector("#fullNameInput");
  const errorEl = modal.querySelector("#profileError");
  const cancelBtn = modal.querySelector("#cancelProfileBtn");
  const closeBtn = modal.querySelector("#closeProfileModal");

  if (fullNameInput) {
    fullNameInput.focus();
  }

  if (cancelBtn && onCancel) {
    cancelBtn.addEventListener("click", () => {
      closeModal();
      onCancel();
    });
  }

  if (closeBtn && onCancel) {
    closeBtn.addEventListener("click", () => {
      closeModal();
      onCancel();
    });
  }

  if (onCancel) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
        onCancel();
      }
    });
  }

  // Saat form disimpan, data dibersihkan terlebih dahulu lalu dikirim ke main.js.
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const profile = {
      fullName: form.querySelector('[name="fullName"]').value.trim(),
      className: form.querySelector('[name="className"]').value.trim(),
      schoolName: form.querySelector('[name="schoolName"]').value.trim(),
    };

    if (!profile.fullName || !profile.className || !profile.schoolName) {
      errorEl.hidden = false;
      return;
    }

    errorEl.hidden = true;
    closeModal();
    onSubmit(profile);
  });
}
