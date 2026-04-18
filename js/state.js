import { formatTopicLabel } from "./utils.js";

// =========================
// STORAGE KEYS AND TOPIC ORDER
// =========================

const PROFILE_STORAGE_KEY = "disada-player-profile";
const PROGRESS_STORAGE_KEY = "disada-topic-progress";

export const TOPIC_ORDER = ["gempa", "kebakaran", "luka", "tersedak"];

// =========================
// STATE FACTORIES
// =========================

// Membuat bentuk data default untuk satu topik.
// Struktur ini dipakai berulang saat inisialisasi, reset, dan update progress.
function createEmptyTopicProgress() {
  return {
    completed: false,
    preTestScore: null,
    postTestScore: null,
    grade: "-",
    gradeTitle: "",
    recommendation: "",
    duration: 0,
    improvement: 0,
  };
}

// Membuat peta progress lengkap untuk seluruh topik yang tersedia.
function createEmptyProgressMap() {
  return TOPIC_ORDER.reduce((progressMap, topic) => {
    progressMap[topic] = createEmptyTopicProgress();
    return progressMap;
  }, {});
}

// =========================
// STORAGE HELPERS
// =========================

// Membaca biodata siswa terakhir dari localStorage.
// Jika data tidak ada atau rusak, aplikasi akan menganggap belum ada profil.
function readSavedProfile() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const rawProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!rawProfile) {
      return null;
    }

    const profile = JSON.parse(rawProfile);
    return {
      fullName: profile.fullName || "",
      className: profile.className || "",
      schoolName: profile.schoolName || "",
    };
  } catch {
    return null;
  }
}

// Membaca progress semua topik dari localStorage.
// Bila ada field yang kurang, nilai default akan tetap dilengkapi.
function readSavedProgress() {
  if (typeof window === "undefined") {
    return createEmptyProgressMap();
  }

  try {
    const rawProgress = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!rawProgress) {
      return createEmptyProgressMap();
    }

    const parsedProgress = JSON.parse(rawProgress);
    const defaultProgress = createEmptyProgressMap();

    TOPIC_ORDER.forEach((topic) => {
      defaultProgress[topic] = {
        ...defaultProgress[topic],
        ...(parsedProgress[topic] || {}),
      };
    });

    return defaultProgress;
  } catch {
    return createEmptyProgressMap();
  }
}

// Menyimpan biodata aktif dari state ke browser.
function persistProfile() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    PROFILE_STORAGE_KEY,
    JSON.stringify({
      fullName: state.userName,
      className: state.userClass,
      schoolName: state.userSchool,
    }),
  );
}

// Menyimpan progress topik aktif ke browser.
function persistProgress() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    PROGRESS_STORAGE_KEY,
    JSON.stringify(state.topicProgress),
  );
}

// =========================
// RUNTIME STATE
// =========================

const savedProfile = readSavedProfile();
const savedProgress = readSavedProgress();

export const state = {
  userName: savedProfile?.fullName || "",
  userClass: savedProfile?.className || "",
  userSchool: savedProfile?.schoolName || "",
  gameDuration: 0,
  preTestScore: 0,
  postTestScore: 0,
  currentStage:
    savedProfile?.fullName && savedProfile?.className && savedProfile?.schoolName
      ? "home"
      : "profileGate",
  currentTopic: "gempa",
  preTestDone: false,
  topicProgress: savedProgress,
};

// =========================
// PUBLIC API
// =========================

// Mengecek apakah seluruh biodata wajib sudah terisi.
export function hasCompleteProfile() {
  return Boolean(
    state.userName.trim() &&
      state.userClass.trim() &&
      state.userSchool.trim(),
  );
}

// Menyimpan biodata siswa baru.
// Saat resetProgress = true, progress lama dibersihkan karena dianggap pengguna baru.
export function savePlayerProfile(profile, options = {}) {
  const { resetProgress = false } = options;

  state.userName = profile.fullName.trim();
  state.userClass = profile.className.trim();
  state.userSchool = profile.schoolName.trim();

  if (resetProgress) {
    state.topicProgress = createEmptyProgressMap();
    resetState();
    persistProgress();
  }

  persistProfile();
}

// Mengambil progress satu topik.
// Jika topik belum pernah dimainkan, fungsi ini tetap mengembalikan bentuk data yang lengkap.
export function getTopicProgress(topic) {
  return state.topicProgress[topic] || createEmptyTopicProgress();
}

// Memperbarui hasil satu topik setelah post-test selesai.
export function updateTopicProgress(topic, topicResult) {
  if (!TOPIC_ORDER.includes(topic)) {
    return;
  }

  state.topicProgress[topic] = {
    ...createEmptyTopicProgress(),
    ...state.topicProgress[topic],
    ...topicResult,
    completed: true,
  };
  persistProgress();
}

// Menghitung berapa topik yang sudah selesai.
export function getCompletedTopicsCount() {
  return TOPIC_ORDER.filter((topic) => getTopicProgress(topic).completed).length;
}

// Mengecek apakah seluruh learning path sudah selesai.
export function areAllTopicsCompleted() {
  return getCompletedTopicsCount() === TOPIC_ORDER.length;
}

// Menyusun dashboard progress yang siap dipakai landing page dan summary.
// Di sini data mentah progress diolah menjadi ringkasan yang lebih mudah ditampilkan.
export function buildProgressDashboard() {
  const topics = TOPIC_ORDER.map((topic) => ({
    topic,
    topicLabel: formatTopicLabel(topic),
    ...getTopicProgress(topic),
  }));
  const completedTopics = topics.filter((topic) => topic.completed);
  const completedCount = completedTopics.length;
  const totalCount = TOPIC_ORDER.length;
  const completionPercent = Math.round((completedCount / totalCount) * 100);

  if (completedCount === 0) {
    return {
      topics,
      completedCount,
      totalCount,
      completionPercent,
      allCompleted: false,
      averagePre: 0,
      averagePost: 0,
      averageGain: 0,
      strongestTopic: null,
      supportTopics: [],
      overallTitle: "Learning path belum dimulai",
      overallSummary:
        "Mulai satu topik terlebih dahulu agar sistem dapat menampilkan perkembangan belajar dan ringkasan capaian siswa.",
      overallRecommendation:
        "Fokus awal: selesaikan topik satu per satu agar siswa memperoleh umpan balik segera setelah setiap simulasi.",
    };
  }

  const averagePre = Math.round(
    completedTopics.reduce((sum, topic) => sum + topic.preTestScore, 0) /
      completedCount,
  );
  const averagePost = Math.round(
    completedTopics.reduce((sum, topic) => sum + topic.postTestScore, 0) /
      completedCount,
  );
  const averageGain = Math.round(
    completedTopics.reduce((sum, topic) => sum + topic.improvement, 0) /
      completedCount,
  );
  const strongestTopic = [...completedTopics].sort((left, right) => {
    if (right.postTestScore !== left.postTestScore) {
      return right.postTestScore - left.postTestScore;
    }

    return right.improvement - left.improvement;
  })[0];
  const supportTopics = completedTopics.filter((topic) => topic.postTestScore < 70);

  let overallTitle = "Capaian keseluruhan cukup";
  if (averagePost >= 85) {
    overallTitle = "Capaian keseluruhan sangat baik";
  } else if (averagePost >= 70) {
    overallTitle = "Capaian keseluruhan baik";
  } else if (averagePost < 55) {
    overallTitle = "Capaian keseluruhan perlu penguatan";
  }

  const overallSummary = areAllTopicsCompleted()
    ? `Seluruh topik telah selesai. Rata-rata pre-test ${averagePre}, rata-rata post-test ${averagePost}, dan rata-rata perubahan skor ${averageGain >= 0 ? `+${averageGain}` : averageGain}. Topik terkuat saat ini adalah ${strongestTopic.topicLabel}.`
    : `${completedCount} dari ${totalCount} topik sudah selesai. Rata-rata post-test sementara ${averagePost} dengan perubahan skor rata-rata ${averageGain >= 0 ? `+${averageGain}` : averageGain}.`;

  const overallRecommendation =
    supportTopics.length > 0
      ? `Prioritaskan penguatan pada topik ${supportTopics.map((topic) => topic.topicLabel).join(", ")} melalui remedial terarah, pengulangan video, dan latihan dengan umpan balik langsung.`
      : "Pertahankan hasil dengan retrieval practice berkala, diskusi reflektif, dan latihan transfer ke skenario baru pada setiap topik.";

  return {
    topics,
    completedCount,
    totalCount,
    completionPercent,
    allCompleted: areAllTopicsCompleted(),
    averagePre,
    averagePost,
    averageGain,
    strongestTopic,
    supportTopics,
    overallTitle,
    overallSummary,
    overallRecommendation,
  };
}

// Mereset state alur sementara tanpa menghapus biodata.
// Fungsi ini dipakai saat pindah layar atau memulai siklus topik baru.
export function resetState() {
  state.gameDuration = 0;
  state.preTestScore = 0;
  state.postTestScore = 0;
  state.currentStage = hasCompleteProfile() ? "home" : "profileGate";
  state.currentTopic = "gempa";
  state.preTestDone = false;
}
