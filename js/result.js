import {
  escapeHtml,
  formatDuration,
  formatScoreChange,
  formatTopicLabel,
  sanitizeFilenamePart,
} from "./utils.js";

// =========================
// CONSTANTS
// =========================

const GRADE_ORDER = ["A", "B", "C", "D"];

// Warna identitas tiap topik dipakai pada kartu summary web dan PNG.
const TOPIC_THEMES = {
  gempa: {
    accent: "#2a6fb0",
    soft: "#eaf4ff",
    strong: "#d4e8fb",
  },
  kebakaran: {
    accent: "#db6a2e",
    soft: "#fff1e7",
    strong: "#ffd9c2",
  },
  luka: {
    accent: "#c08a17",
    soft: "#fff7df",
    strong: "#fde8aa",
  },
  tersedak: {
    accent: "#157a74",
    soft: "#e7f8f6",
    strong: "#c8eeea",
  },
};

// Profil grade menyimpan seluruh informasi pedagogis yang ditampilkan ke user.
// Satu sumber data ini dipakai untuk mini report, summary, dan rubric.
const GRADE_PROFILES = {
  A: {
    grade: "A",
    accent: "#2f9e44",
    title: "Sangat Baik",
    mastery: "Penguasaan materi sangat kuat.",
    rubric: "Post-test 85-100. Tetap A meskipun kenaikan kecil karena penguasaan akhir sudah tinggi.",
    pedagogicalFocus: "Fokus tindak lanjut: pengayaan dan transfer ke situasi baru.",
    recommendation:
      "Berikan tugas pengayaan, variasi skenario yang lebih kompleks, latihan penjelasan ulang, dan retrieval practice berkala agar retensi serta transfer belajar tetap kuat.",
  },
  B: {
    grade: "B",
    accent: "#1f6fb2",
    title: "Baik",
    mastery: "Penguasaan materi baik dan fungsional.",
    rubric: "Post-test 70-84. Dapat naik ke A bila kenaikan skor sangat kuat.",
    pedagogicalFocus: "Fokus tindak lanjut: penguatan konsep inti dan konsistensi performa.",
    recommendation:
      "Lakukan penguatan melalui review singkat, latihan retrieval, umpan balik langsung pada kesalahan kecil, dan simulasi ulang dengan konteks berbeda agar pemahaman lebih mantap.",
  },
  C: {
    grade: "C",
    accent: "#d98f2b",
    title: "Cukup",
    mastery: "Pemahaman dasar sudah ada, namun belum stabil.",
    rubric: "Post-test 55-69. Dapat naik ke B bila terjadi kenaikan skor yang besar.",
    pedagogicalFocus: "Fokus tindak lanjut: remedial terarah dan penguatan miskonsepsi utama.",
    recommendation:
      "Fokus pada remedial terarah dengan mengidentifikasi miskonsepsi utama, memecah materi menjadi langkah-langkah kecil, lalu mengulang video dan latihan dengan umpan balik langsung.",
  },
  D: {
    grade: "D",
    accent: "#d94848",
    title: "Perlu Pendampingan",
    mastery: "Penguasaan materi akhir masih rendah.",
    rubric: "Post-test di bawah 55 atau terjadi penurunan tajam yang menunjukkan pemahaman belum mantap.",
    pedagogicalFocus: "Fokus tindak lanjut: pembelajaran ulang terbimbing dan evaluasi bertahap.",
    recommendation:
      "Lakukan pembelajaran ulang secara bertahap dengan demonstrasi langsung, guided practice, pemeriksaan pemahaman per langkah, dan evaluasi ulang setelah sesi pendampingan.",
  },
};

// =========================
// GRADE HELPERS
// =========================

// Menjaga indeks grade tetap berada di antara A sampai D.
function clampGradeIndex(index) {
  return Math.max(0, Math.min(GRADE_ORDER.length - 1, index));
}

// Menentukan grade dasar hanya dari skor post-test akhir.
function getBaseGradeFromPostTest(postTestScore) {
  if (postTestScore >= 85) {
    return "A";
  }

  if (postTestScore >= 70) {
    return "B";
  }

  if (postTestScore >= 55) {
    return "C";
  }

  return "D";
}

// Menggabungkan dua sinyal penilaian:
// 1. penguasaan akhir dari post-test
// 2. gain atau penurunan yang sangat tajam sebagai penyesuaian
export function getGradeDetails(preTestScore, postTestScore) {
  const improvement = postTestScore - preTestScore;
  const baseGrade = getBaseGradeFromPostTest(postTestScore);
  let baseIndex = GRADE_ORDER.indexOf(baseGrade);

  if (improvement >= 20 && baseGrade !== "A") {
    baseIndex -= 1;
  } else if (improvement <= -20 && baseGrade !== "D") {
    baseIndex += 1;
  }

  const finalGrade = GRADE_ORDER[clampGradeIndex(baseIndex)];
  const profile = GRADE_PROFILES[finalGrade];

  return {
    ...profile,
    baseGrade,
    postTestScore,
    preTestScore,
    improvement,
  };
}

// Label metrik perubahan skor dibuat dinamis agar mini report lebih informatif.
function getImprovementLabel(improvement) {
  if (improvement > 0) {
    return "Kenaikan Skor";
  }

  if (improvement < 0) {
    return "Penurunan Skor";
  }

  return "Perubahan Skor";
}

// =========================
// CANVAS HELPERS
// =========================

// Menggambar kartu dengan sudut membulat untuk semua elemen PNG.
function drawRoundedRect(ctx, x, y, width, height, radius, fillStyle) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

// Membungkus teks panjang ke beberapa baris tanpa library tambahan.
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(" ");
  let currentLine = "";
  let currentY = y;

  words.forEach((word) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && currentLine) {
      ctx.fillText(currentLine, x, currentY);
      currentLine = word;
      currentY += lineHeight;
      return;
    }

    currentLine = candidate;
  });

  if (currentLine) {
    ctx.fillText(currentLine, x, currentY);
  }
}

// Menggambar kartu statistik kecil yang dipakai berulang pada PNG.
function drawStatCard(ctx, x, y, width, height, accent, label, value) {
  drawRoundedRect(ctx, x, y, width, height, 24, "#ffffff");
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, 12, height);
  ctx.fillStyle = "#5b6b79";
  ctx.font = '600 22px "Segoe UI", sans-serif';
  ctx.fillText(label, x + 34, y + 46);
  ctx.fillStyle = "#1e3347";
  ctx.font =
    String(value).length > 10
      ? '700 30px "Segoe UI", sans-serif'
      : '700 46px "Segoe UI", sans-serif';
  drawWrappedText(ctx, value, x + 34, y + 102, width - 56, 30);
}

// Mengambil tema warna topik, dengan gempa sebagai fallback aman.
function getTopicTheme(topicKey) {
  return TOPIC_THEMES[topicKey] || TOPIC_THEMES.gempa;
}

// =========================
// RESULT DATA HELPERS
// =========================

// Tanggal laporan dipisahkan ke helper agar formatnya konsisten di semua hasil.
function formatReportDate() {
  return new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// Background laporan memakai gradient dan ornamen lingkaran lembut.
// Tujuannya agar hasil unduhan terasa seperti report visual, bukan screenshot biasa.
function fillCanvasBackground(ctx, width, height, circles) {
  const backgroundGradient = ctx.createLinearGradient(0, 0, width, height);
  backgroundGradient.addColorStop(0, "#dcefff");
  backgroundGradient.addColorStop(1, "#edf9ee");
  ctx.fillStyle = backgroundGradient;
  ctx.fillRect(0, 0, width, height);

  ctx.globalAlpha = 0.14;
  circles.forEach((circle) => {
    ctx.fillStyle = circle.color;
    ctx.beginPath();
    ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// Menyusun data statistik mini report satu topik sebelum dirender ke HTML/PNG.
function createResultStatItems(preTestScore, postTestScore, duration, gradeDetails) {
  return [
    { label: "Pre-Test", value: `${preTestScore}`, accent: "#1f6fb2" },
    { label: "Post-Test", value: `${postTestScore}`, accent: "#2f9e44" },
    { label: "Durasi Game", value: duration.summary, accent: "#d94848" },
    {
      label: getImprovementLabel(gradeDetails.improvement),
      value: formatScoreChange(gradeDetails.improvement),
      accent: gradeDetails.improvement >= 0 ? gradeDetails.accent : "#d94848",
    },
  ];
}

// Menyusun data statistik ringkasan keseluruhan 4 topik.
function createDashboardMetricCards(dashboard) {
  return [
    { label: "Rata-rata Pre", value: `${dashboard.averagePre}`, accent: "#1f6fb2" },
    { label: "Rata-rata Post", value: `${dashboard.averagePost}`, accent: "#2f9e44" },
    {
      label: "Rata-rata Perubahan",
      value: formatScoreChange(dashboard.averageGain),
      accent: dashboard.averageGain >= 0 ? "#d98f2b" : "#d94848",
    },
    {
      label: "Topik Terkuat",
      value: dashboard.strongestTopic ? dashboard.strongestTopic.topicLabel : "-",
      accent: "#1f6fb2",
    },
  ];
}

// Menyusun statistik kecil untuk setiap kartu topik di PNG summary.
function createTopicStatItems(topic) {
  return [
    { label: "Pre", value: `${topic.preTestScore}` },
    { label: "Post", value: `${topic.postTestScore}` },
    { label: "Perubahan", value: formatScoreChange(topic.improvement) },
    { label: "Durasi", value: formatDuration(topic.duration || 0).summary },
  ];
}

// Menggambar satu kartu topik pada PNG summary.
// Fungsi ini memusatkan seluruh layout visual per topik agar mudah dirawat.
function drawTopicSummaryCard(ctx, topic, cardX, cardY) {
  const topicTheme = getTopicTheme(topic.topic);
  const topicStats = createTopicStatItems(topic);

  drawRoundedRect(ctx, cardX, cardY, 650, 330, 30, "#ffffff");
  drawRoundedRect(ctx, cardX, cardY, 650, 84, 30, topicTheme.soft);
  ctx.fillStyle = topicTheme.accent;
  ctx.fillRect(cardX, cardY, 14, 330);

  drawRoundedRect(ctx, cardX + 28, cardY + 24, 150, 34, 17, "#ffffff");
  ctx.fillStyle = topicTheme.accent;
  ctx.font = '700 16px "Segoe UI", sans-serif';
  ctx.fillText(topic.topicLabel, cardX + 46, cardY + 47);

  drawRoundedRect(ctx, cardX + 520, cardY + 14, 104, 64, 20, topicTheme.accent);
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 36px "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(topic.grade, cardX + 572, cardY + 58);

  ctx.fillStyle = topicTheme.accent;
  ctx.font = '700 14px "Segoe UI", sans-serif';
  ctx.fillText("GRADE", cardX + 572, cardY + 106);
  ctx.fillStyle = "#314559";
  ctx.font = '700 23px "Segoe UI", sans-serif';
  ctx.fillText(topic.gradeTitle || "", cardX + 338, cardY + 52);
  ctx.textAlign = "start";

  topicStats.forEach((stat, statIndex) => {
    const statX = cardX + 30 + statIndex * 148;
    drawRoundedRect(ctx, statX, cardY + 112, 128, 82, 18, "#ffffff");
    ctx.fillStyle = topicTheme.strong;
    ctx.fillRect(statX, cardY + 112, 8, 82);
    ctx.fillStyle = "#6b7a88";
    ctx.font = '600 16px "Segoe UI", sans-serif';
    ctx.fillText(stat.label, statX + 16, cardY + 143);
    ctx.fillStyle = "#1e3347";
    ctx.font = '700 24px "Segoe UI", sans-serif';
    drawWrappedText(ctx, stat.value, statX + 16, cardY + 174, 98, 22);
  });

  ctx.strokeStyle = topicTheme.strong;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 30, cardY + 220);
  ctx.lineTo(cardX + 620, cardY + 220);
  ctx.stroke();

  ctx.fillStyle = topicTheme.accent;
  ctx.font = '700 15px "Segoe UI", sans-serif';
  ctx.fillText("TINDAK LANJUT", cardX + 30, cardY + 250);
  ctx.fillStyle = "#4c5d6b";
  ctx.font = '400 16px "Segoe UI", sans-serif';
  drawWrappedText(ctx, topic.recommendation, cardX + 30, cardY + 282, 588, 22);
}

// Membangun HTML kartu statistik pada mini report topik.
function buildResultStatsHtml(statItems) {
  return statItems
    .map(
      (stat) => `
        <div class="result-stat">
          <span>${stat.label}</span>
          <strong${stat.accent ? ` style="color: ${stat.accent};"` : ""}>${stat.value}</strong>
        </div>
      `,
    )
    .join("");
}

// Membangun daftar rubric grade A-D pada panel kanan mini report.
function buildGradeRubricHtml(activeGrade) {
  return GRADE_ORDER.map((gradeKey) => {
    const item = GRADE_PROFILES[gradeKey];
    return `
      <div class="grade-rubric-item ${item.grade === activeGrade ? "active" : ""}" style="--grade-item-accent: ${item.accent};">
        <div class="grade-rubric-head">
          <strong>${item.grade}</strong>
          <span>${item.title}</span>
        </div>
        <p>${item.rubric}</p>
      </div>
    `;
  }).join("");
}

// =========================
// PUBLIC API
// =========================

// Mengubah canvas menjadi file PNG dan memicu unduhan di browser.
function downloadCanvas(canvas, fileName) {
  const link = document.createElement("a");
  link.download = fileName;
  link.href = canvas.toDataURL("image/png");
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Membuat satu gambar PNG gabungan yang berisi progres seluruh topik.
// Fungsi ini dipakai saat semua topik selesai dan user menekan tombol unduh summary.
export function downloadProgressSummaryImage(studentProfile, dashboard) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const summaryDate = formatReportDate();
  const completedTopics = dashboard.topics.filter((topic) => topic.completed);

  canvas.width = 1600;
  canvas.height = 1940;

  fillCanvasBackground(ctx, canvas.width, canvas.height, [
    { x: 1320, y: 170, radius: 180, color: "#1f6fb2" },
    { x: 220, y: 1360, radius: 260, color: "#2f9e44" },
  ]);

  drawRoundedRect(ctx, 60, 50, 1480, 1840, 38, "#ffffff");
  drawRoundedRect(ctx, 100, 190, 500, 220, 28, "#f5faff");
  drawRoundedRect(ctx, 630, 190, 870, 220, 28, "#1f6fb2");
  drawRoundedRect(ctx, 100, 455, 1400, 185, 28, "#f9fbfd");
  drawRoundedRect(ctx, 100, 660, 1400, 860, 28, "#f8fbff");
  drawRoundedRect(ctx, 100, 1550, 1400, 270, 28, "#f9fbfd");

  ctx.fillStyle = "#1f6fb2";
  ctx.font = '700 30px "Segoe UI", sans-serif';
  ctx.fillText("Progress Summary DISADA", 100, 110);

  ctx.fillStyle = "#274050";
  ctx.font = '700 50px "Segoe UI", sans-serif';
  ctx.fillText("Laporan Kemajuan 4 Topik", 100, 160);

  ctx.fillStyle = "#6d7a88";
  ctx.font = '600 22px "Segoe UI", sans-serif';
  ctx.fillText("Peserta", 135, 235);

  ctx.fillStyle = "#19324a";
  ctx.font = '700 42px "Segoe UI", sans-serif';
  drawWrappedText(ctx, studentProfile.userName || "Pemain", 135, 295, 400, 48);

  ctx.fillStyle = "#4c5d6b";
  ctx.font = '600 24px "Segoe UI", sans-serif';
  ctx.fillText(`Kelas: ${studentProfile.userClass || "-"}`, 135, 350);
  drawWrappedText(ctx, `Sekolah: ${studentProfile.userSchool || "-"}`, 135, 390, 400, 32);

  ctx.fillStyle = "#b9dcff";
  ctx.font = '600 20px "Segoe UI", sans-serif';
  ctx.fillText("Ringkasan Umum", 670, 235);

  ctx.fillStyle = "#ffffff";
  ctx.font = '700 42px "Segoe UI", sans-serif';
  ctx.fillText(dashboard.overallTitle, 670, 300);

  ctx.font = '400 24px "Segoe UI", sans-serif';
  drawWrappedText(
    ctx,
    `Tanggal: ${summaryDate}. Selesai ${dashboard.completedCount}/${dashboard.totalCount} topik dengan rata-rata post-test ${dashboard.averagePost}.`,
    670,
    350,
    760,
    34,
  );

  const metricCards = createDashboardMetricCards(dashboard);

  metricCards.forEach((card, index) => {
    drawStatCard(ctx, 120 + index * 340, 500, 305, 118, card.accent, card.label, card.value);
  });

  ctx.fillStyle = "#1f6fb2";
  ctx.font = '700 24px "Segoe UI", sans-serif';
  ctx.fillText("Progress Per Topik", 130, 710);

  ctx.fillStyle = "#6b7a88";
  ctx.font = '400 20px "Segoe UI", sans-serif';
  ctx.fillText(
    "Setiap kartu menampilkan performa inti dan rekomendasi tindak lanjut untuk masing-masing topik.",
    130,
    746,
  );

  // Setiap topik digambar ke posisi grid 2x2 agar mudah dibandingkan.
  completedTopics.forEach((topic, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const cardX = 100 + column * 690;
    const cardY = 790 + row * 360;
    drawTopicSummaryCard(ctx, topic, cardX, cardY);
  });

  ctx.fillStyle = "#1f6fb2";
  ctx.font = '700 24px "Segoe UI", sans-serif';
  ctx.fillText("Ringkasan Capaian Keseluruhan", 130, 1595);

  ctx.fillStyle = "#4c5d6b";
  ctx.font = '400 22px "Segoe UI", sans-serif';
  drawWrappedText(ctx, dashboard.overallSummary, 130, 1650, 1280, 34);
  drawWrappedText(
    ctx,
    `Rekomendasi keseluruhan: ${dashboard.overallRecommendation}`,
    130,
    1732,
    1280,
    32,
  );

  const fileName = [
    "progress-summary-disada",
    sanitizeFilenamePart(studentProfile.userName, "pemain"),
  ].join("-");
  downloadCanvas(canvas, `${fileName}.png`);
}

// Merender mini report untuk satu topik yang baru selesai dikerjakan.
export function renderResult(app, state, restart) {
  const duration = formatDuration(state.gameDuration);
  const gradeDetails = getGradeDetails(state.preTestScore, state.postTestScore);
  const statItems = createResultStatItems(
    state.preTestScore,
    state.postTestScore,
    duration,
    gradeDetails,
  );

  app.innerHTML = `
    <section class="panel fade-in result-screen">
      <div class="result-header">
        <div>
          <p class="eyebrow">Laporan Pemain</p>
          <h2>Simulasi selesai</h2>
          <p>Hasil akhir dilengkapi rekomendasi tindak lanjut agar guru atau fasilitator lebih mudah menentukan langkah pembelajaran berikutnya.</p>
        </div>
        <div class="result-badge">${formatTopicLabel(state.currentTopic)}</div>
      </div>

      <div class="result-layout">
        <div class="result-card result-card-main">
          <div class="result-card-top">
            <div>
              <p class="result-meta-label">Peserta</p>
              <h3>${escapeHtml(state.userName || "Pemain")}</h3>
              <p class="result-meta">${escapeHtml(state.userClass || "-")} - ${escapeHtml(state.userSchool || "-")}</p>
            </div>
            <div class="result-grade-badge" style="--grade-accent: ${gradeDetails.accent};">
              <span>Grade</span>
              <strong>${gradeDetails.grade}</strong>
            </div>
          </div>

          <p class="result-grade-description">${gradeDetails.pedagogicalFocus}</p>

          <div class="result-stats">${buildResultStatsHtml(statItems)}</div>
        </div>

        <aside class="result-grade-panel" style="--grade-accent: ${gradeDetails.accent};">
          <p class="eyebrow">Keterangan Grade</p>
          <h3>Grade ${gradeDetails.grade} - ${gradeDetails.title}</h3>
          <p class="result-grade-description">${gradeDetails.mastery}</p>
          <p class="result-grade-note"><strong>Rubrik:</strong> ${gradeDetails.rubric}</p>
          <p class="result-grade-note"><strong>Fokus pedagogis:</strong> ${gradeDetails.pedagogicalFocus}</p>
          <p class="result-grade-note"><strong>Rekomendasi tindak lanjut:</strong> ${gradeDetails.recommendation}</p>

          <div class="grade-rubric-list">${buildGradeRubricHtml(gradeDetails.grade)}</div>
        </aside>
      </div>

      <div class="result-actions">
        <button class="btn btn-secondary btn-pill" id="restartBtn" type="button">Pilih Simulasi Lain</button>
      </div>
    </section>
  `;

  app.querySelector("#restartBtn").addEventListener("click", restart);
}
