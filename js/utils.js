// =========================
// SHARED FORMATTERS
// =========================

// Mengamankan teks dari input pengguna sebelum dimasukkan ke HTML.
// Ini penting agar nama siswa, kelas, dan sekolah tidak merusak struktur DOM.
export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char] || char;
  });
}

// Mengubah key topik internal menjadi label yang ramah dibaca pengguna.
export function formatTopicLabel(topic = "") {
  const topicLabels = {
    gempa: "Gempa",
    kebakaran: "Kebakaran",
    luka: "Luka Bakar",
    tersedak: "Tersedak",
  };

  return topicLabels[topic] || topic;
}

// Mengubah detik mentah menjadi beberapa format durasi yang siap dipakai.
// label dipakai untuk tampilan jam, sedangkan summary dipakai di kartu ringkas.
export function formatDuration(totalSeconds = 0) {
  const total = Number.isFinite(totalSeconds) ? Math.max(0, totalSeconds) : 0;
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return {
    minutes,
    seconds,
    label: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    summary: `${minutes}m ${seconds}s`,
  };
}

// Menambahkan tanda + untuk skor positif agar perubahan lebih mudah dibaca.
export function formatScoreChange(value = 0) {
  const score = Number.isFinite(value) ? value : 0;
  return score > 0 ? `+${score}` : `${score}`;
}

// Membersihkan teks agar aman dipakai sebagai nama file hasil unduhan.
export function sanitizeFilenamePart(value = "", fallback = "hasil") {
  const cleaned = String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned || fallback;
}
