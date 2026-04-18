import { escapeHtml } from "./utils.js";

// =========================
// QUESTION BANK
// =========================

const questionsByTopic = {
  gempa: [
    {
      q: "Apa yang harus dilakukan saat gempa?",
      o: ["Lari keluar", "Berlindung di bawah meja", "Berdiri diam"],
      a: 1,
    },
    {
      q: "Posisi aman saat gempa adalah?",
      o: ["Dekat jendela", "Di bawah meja", "Di tangga"],
      a: 1,
    },
    {
      q: "Setelah gempa, apa yang harus dilakukan?",
      o: ["Kembali ke rumah", "Periksa kerusakan", "Lari ke luar"],
      a: 1,
    },
    {
      q: "Apa yang tidak boleh dilakukan saat gempa?",
      o: ["Berlindung", "Menggunakan lift", "Keluar rumah"],
      a: 1,
    },
    {
      q: "Berapa lama gempa biasanya berlangsung?",
      o: ["Beberapa detik", "Beberapa menit", "Beberapa jam"],
      a: 0,
    },
  ],
  kebakaran: [
    {
      q: "Apa yang harus dilakukan jika ada kebakaran?",
      o: ["Sembunyi", "Keluar rumah", "Tidur"],
      a: 1,
    },
    {
      q: "Api kecil bisa dipadamkan dengan?",
      o: ["Air", "Angin", "Kertas"],
      a: 0,
    },
    {
      q: "Apa yang tidak boleh digunakan untuk memadamkan api?",
      o: ["Air", "Minyak", "Kain basah"],
      a: 1,
    },
    {
      q: "Nomor darurat kebakaran di Indonesia?",
      o: ["112", "113", "115"],
      a: 1,
    },
    {
      q: "Apa yang harus dilakukan jika pakaian terbakar?",
      o: ["Lari", "Berguling di tanah", "Berdiri diam"],
      a: 1,
    },
  ],
  luka: [
    {
      q: "Pertolongan pertama untuk luka bakar?",
      o: ["Air dingin", "Minyak", "Es"],
      a: 0,
    },
    {
      q: "Luka bakar derajat 1 ditandai dengan?",
      o: ["Kulit merah", "Luka terbuka", "Kulit hitam"],
      a: 0,
    },
    {
      q: "Apa yang tidak boleh diberikan pada luka bakar?",
      o: ["Kain bersih", "Minyak", "Air dingin"],
      a: 1,
    },
    {
      q: "Luka bakar harus segera?",
      o: ["Dibiarkan", "Dibersihkan", "Dibawa ke dokter"],
      a: 2,
    },
    {
      q: "Apa yang harus dilakukan jika luka bakar besar?",
      o: ["Pulang", "Hubungi ambulans", "Tidur"],
      a: 1,
    },
  ],
  tersedak: [
    {
      q: "Apa yang harus dilakukan jika seseorang tersedak?",
      o: ["Minum air", "Heimlich maneuver", "Diam"],
      a: 1,
    },
    {
      q: "Heimlich maneuver dilakukan dengan?",
      o: ["Tekan perut", "Pukul punggung", "Keduanya"],
      a: 2,
    },
    {
      q: "Orang tersedak harus?",
      o: ["Didiamkan", "Ditepuk punggung", "Dibiarkan tidur"],
      a: 1,
    },
    {
      q: "Jika tersedak parah, hubungi?",
      o: ["Polisi", "Ambulans", "Teman"],
      a: 1,
    },
    {
      q: "Apa yang tidak boleh dilakukan pada orang tersedak?",
      o: ["Berikan minum", "Lakukan Heimlich", "Panggil bantuan"],
      a: 0,
    },
  ],
};

const postTestQuestionsByTopic = {
  gempa: [
    {
      q: "Saat gempa, posisi paling aman?",
      o: ["Dekat kaca", "Di bawah meja", "Di tangga"],
      a: 1,
    },
    {
      q: "Setelah gempa, apa yang harus dilakukan?",
      o: ["Kembali ke rumah", "Periksa kerusakan", "Lari ke luar"],
      a: 1,
    },
    {
      q: "Apa yang tidak boleh dilakukan saat gempa?",
      o: ["Berlindung", "Menggunakan lift", "Keluar rumah"],
      a: 1,
    },
    {
      q: "Berapa lama gempa biasanya berlangsung?",
      o: ["Beberapa detik", "Beberapa menit", "Beberapa jam"],
      a: 0,
    },
    {
      q: "Apa yang harus dilakukan jika terjebak di bawah reruntuhan?",
      o: ["Berteriak", "Tetap tenang dan tunggu bantuan", "Bergerak cepat"],
      a: 1,
    },
  ],
  kebakaran: [
    {
      q: "Api kecil bisa dipadamkan dengan?",
      o: ["Air", "Angin", "Kertas"],
      a: 0,
    },
    {
      q: "Apa yang tidak boleh digunakan untuk memadamkan api?",
      o: ["Air", "Minyak", "Kain basah"],
      a: 1,
    },
    {
      q: "Nomor darurat kebakaran di Indonesia?",
      o: ["112", "113", "115"],
      a: 1,
    },
    {
      q: "Apa yang harus dilakukan jika pakaian terbakar?",
      o: ["Lari", "Berguling di tanah", "Berdiri diam"],
      a: 1,
    },
    {
      q: "Jika ada asap tebal, apa yang harus dilakukan?",
      o: ["Bernapas dalam", "Merangkak rendah", "Berdiri tinggi"],
      a: 1,
    },
  ],
  luka: [
    {
      q: "Luka bakar tidak boleh diberi?",
      o: ["Air dingin", "Minyak", "Kain bersih"],
      a: 1,
    },
    {
      q: "Luka bakar derajat 2 ditandai dengan?",
      o: ["Kulit merah", "Luka terbuka", "Kulit hitam"],
      a: 1,
    },
    {
      q: "Apa yang harus dilakukan pada luka bakar?",
      o: ["Dibersihkan", "Diberi minyak", "Dibiarkan"],
      a: 0,
    },
    {
      q: "Luka bakar harus segera?",
      o: ["Dibiarkan", "Dibersihkan", "Dibawa ke dokter"],
      a: 2,
    },
    {
      q: "Apa yang harus dilakukan jika luka bakar besar?",
      o: ["Pulang", "Hubungi ambulans", "Tidur"],
      a: 1,
    },
  ],
  tersedak: [
    {
      q: "Orang tersedak harus?",
      o: ["Didiamkan", "Ditepuk punggung", "Dibiarkan tidur"],
      a: 1,
    },
    {
      q: "Heimlich maneuver dilakukan dengan?",
      o: ["Tekan perut", "Pukul punggung", "Keduanya"],
      a: 2,
    },
    {
      q: "Jika tersedak parah, hubungi?",
      o: ["Polisi", "Ambulans", "Teman"],
      a: 1,
    },
    {
      q: "Apa yang tidak boleh dilakukan pada orang tersedak?",
      o: ["Berikan minum", "Lakukan Heimlich", "Panggil bantuan"],
      a: 0,
    },
    {
      q: "Orang tersedak harus diposisikan?",
      o: ["Berbaring", "Berdiri", "Miring"],
      a: 2,
    },
  ],
};

const explanationsByTopic = {
  preTestScore: {
    gempa: [
      "Saat gempa, prioritas utama adalah melindungi kepala dan tubuh dari benda jatuh. Berlindung di bawah meja lebih aman daripada berlari panik.",
      "Di bawah meja yang kokoh membantu melindungi tubuh dari reruntuhan ringan atau benda yang jatuh.",
      "Setelah guncangan berhenti, kondisi sekitar perlu diperiksa agar kita tahu apakah ada bahaya lanjutan seperti retakan atau benda jatuh.",
      "Lift berbahaya saat gempa karena listrik bisa padam dan sistem bisa rusak, sehingga orang bisa terjebak.",
      "Sebagian besar gempa terasa beberapa detik sampai puluhan detik, meskipun dampaknya bisa berlangsung lebih lama.",
    ],
    kebakaran: [
      "Jika terjadi kebakaran, langkah awal paling aman adalah segera keluar dari area berbahaya dan mencari tempat aman.",
      "Untuk api kecil tertentu, air dapat membantu memadamkan sumber panas. Namun ini tidak berlaku untuk semua jenis api.",
      "Minyak tidak digunakan untuk memadamkan api karena justru dapat memperbesar nyala api.",
      "Nomor darurat pemadam kebakaran di Indonesia adalah 113.",
      "Jika pakaian terbakar, teknik stop-drop-roll atau berguling di tanah membantu memutus suplai oksigen ke api.",
    ],
    luka: [
      "Air dingin mengalir membantu menurunkan suhu kulit dan menghentikan proses panas pada area luka bakar.",
      "Luka bakar derajat 1 umumnya ditandai kulit kemerahan, nyeri, dan belum sampai luka terbuka.",
      "Minyak tidak boleh dioleskan karena dapat menahan panas pada kulit dan memperparah iritasi.",
      "Luka bakar perlu dibawa ke tenaga medis bila kondisi cukup berat, luas, atau mengganggu fungsi tubuh.",
      "Luka bakar besar adalah kondisi gawat darurat sehingga bantuan medis atau ambulans perlu dihubungi.",
    ],
    tersedak: [
      "Pada tersedak berat, tindakan penanganan aktif seperti Heimlich maneuver diperlukan agar sumbatan bisa keluar.",
      "Heimlich maneuver dilakukan dengan dorongan ke perut bagian atas untuk membantu mengeluarkan benda yang menyumbat.",
      "Tepukan punggung bisa membantu saat tersedak, terutama jika dilakukan dengan teknik yang benar.",
      "Jika tersedak parah dan tidak membaik, ambulans atau bantuan medis darurat harus segera dihubungi.",
      "Memberi minum pada orang yang tersedak dapat memperburuk sumbatan dan meningkatkan risiko aspirasi.",
    ],
  },
  postTestScore: {
    gempa: [
      "Menjauh dari kaca dan berlindung di bawah meja lebih aman karena mengurangi risiko terkena pecahan atau benda jatuh.",
      "Setelah gempa, periksa kerusakan, kondisi sekitar, dan jalur aman sebelum bergerak lebih jauh.",
      "Menggunakan lift tetap tidak aman saat gempa maupun sesudahnya karena sistem bangunan bisa terganggu.",
      "Gempa umumnya berlangsung singkat, sehingga respons cepat dalam beberapa detik sangat penting.",
      "Jika terjebak, tetap tenang membantu menghemat energi dan membuat peluang ditemukan tim penyelamat lebih besar.",
    ],
    kebakaran: [
      "Air dapat dipakai pada api kecil tertentu, tetapi tetap perlu memahami jenis sumber apinya terlebih dahulu.",
      "Minyak bukan alat pemadam. Pada api berbahan minyak, air justru dapat menyebarkan api lebih luas.",
      "113 adalah nomor darurat pemadam kebakaran yang perlu diingat dalam situasi kebakaran.",
      "Berguling di tanah membantu memadamkan api pada pakaian dengan mengurangi suplai oksigen.",
      "Asap tebal naik ke atas, sehingga merangkak rendah membantu mendapatkan udara yang relatif lebih aman untuk bernapas.",
    ],
    luka: [
      "Minyak tidak boleh diberikan pada luka bakar karena mengunci panas dan mengganggu penanganan medis.",
      "Luka bakar derajat 2 biasanya sudah melibatkan lapisan kulit lebih dalam dan dapat menimbulkan lepuh atau luka terbuka.",
      "Luka bakar perlu dibersihkan dan didinginkan dengan benar, bukan dibiarkan atau diberi bahan yang salah.",
      "Pada luka bakar yang serius, penanganan dokter diperlukan agar komplikasi bisa dicegah.",
      "Luka bakar besar harus segera ditangani sebagai keadaan darurat medis.",
    ],
    tersedak: [
      "Tepukan punggung adalah salah satu langkah awal yang dapat membantu melepaskan sumbatan pada saluran napas.",
      "Penanganan tersedak bisa melibatkan tepukan punggung dan dorongan perut, sesuai kondisi korban.",
      "Ambulans harus dihubungi bila tersedak berat, korban membiru, atau tidak dapat bernapas dengan baik.",
      "Memberi minum pada korban tersedak bukan pertolongan yang tepat dan bisa memperparah keadaan.",
      "Posisi miring dapat membantu menjaga jalan napas dan mencegah aspirasi pada kondisi tertentu setelah penanganan.",
    ],
  },
};

const questionsByStage = {
  preTestScore: questionsByTopic,
  postTestScore: postTestQuestionsByTopic,
};

// =========================
// HELPERS
// =========================

// Memilih bank soal berdasarkan jenis tes dan topik yang sedang aktif.
function getQuizQuestions(scoreKey, topic) {
  const questionSet = questionsByStage[scoreKey] || questionsByStage.preTestScore;
  return questionSet[topic] || questionSet.gempa;
}

function getQuizExplanations(scoreKey, topic) {
  const explanationSet =
    explanationsByTopic[scoreKey] || explanationsByTopic.preTestScore;
  return explanationSet[topic] || explanationSet.gempa;
}

// Membangun HTML seluruh soal untuk satu sesi quiz.
function buildQuizHtml(title, questions, idPrefix) {
  let html = `
    <section class="panel fade-in">
      <div class="quiz-header">
        <h2>${title}</h2>
        <p class="quiz-sub">Pilih jawaban yang paling tepat menurut kamu.</p>
      </div>
      <form id="quizForm" class="quiz-form">
  `;

  questions.forEach((q, i) => {
    html += `
      <div class="question-card">
        <div class="q-number">Pertanyaan ${i + 1}</div>
        <p class="q-text">${q.q}</p>
        <div class="option-grid">
          ${q.o
            .map(
              (opt, j) => `
            <label class="custom-radio">
              <input type="radio" name="${idPrefix}${i}" value="${j}" required>
              <span class="radio-tile">
                <span class="radio-icon"></span>
                <span class="radio-label">${opt}</span>
              </span>
            </label>
          `,
            )
            .join("")}
        </div>
      </div>
    `;
  });

  html += `
        <div class="form-actions">
          <button type="submit" class="btn btn-primary btn-lg">Kirim Jawaban</button>
        </div>
      </form>
    </section>
  `;
  return html;
}

// Membangun layar feedback setelah quiz selesai.
// Di sini siswa bisa langsung belajar dari jawaban benar dan alasannya.
function buildScoreFeedbackHtml(title, score, reviewItems) {
  return `
    <section class="panel fade-in">
      <div class="quiz-header">
        <h2>${escapeHtml(title)}</h2>
        <p class="quiz-sub">Skor akhir kamu: <strong>${score}</strong>. Pelajari kembali alasan di bawah sebelum lanjut.</p>
      </div>

      <div class="quiz-review-list">
        ${reviewItems
          .map(
            (item, index) => `
              <article class="quiz-review-card ${item.isCorrect ? "is-correct" : "is-wrong"}">
                <div class="quiz-review-head">
                  <div>
                    <div class="q-number">Pertanyaan ${index + 1}</div>
                    <p class="q-text">${escapeHtml(item.question)}</p>
                  </div>
                  <span class="quiz-review-badge">${item.isCorrect ? "Benar" : "Perlu diperbaiki"}</span>
                </div>

                <div class="quiz-review-answer">
                  <span class="quiz-review-label">Jawaban kamu</span>
                  <strong>${escapeHtml(item.selectedAnswer)}</strong>
                </div>

                <div class="quiz-review-answer quiz-review-answer-correct">
                  <span class="quiz-review-label">Jawaban benar</span>
                  <strong>${escapeHtml(item.correctAnswer)}</strong>
                </div>

                <p class="quiz-review-reason"><strong>Alasan:</strong> ${escapeHtml(item.reason)}</p>
              </article>
            `,
          )
          .join("")}
      </div>

      <div class="form-actions">
        <button class="btn btn-primary btn-lg" id="nextBtn" type="button">Lanjut</button>
      </div>
    </section>
  `;
}

// =========================
// PUBLIC RENDERER
// =========================

// Merender quiz aktif, menghitung skor, lalu mengirim hasil ke alur berikutnya.
export function renderQuiz(
  app,
  title,
  scoreKey,
  state,
  onComplete,
  topic = null,
) {
  const questions = getQuizQuestions(scoreKey, topic);
  const explanations = getQuizExplanations(scoreKey, topic);
  const idPrefix = scoreKey === "preTestScore" ? "pre" : "post";

  app.innerHTML = buildQuizHtml(title, questions, idPrefix);

  const form = app.querySelector("#quizForm");
  if (!form) return;

  // Saat user submit, setiap jawaban dibandingkan dengan indeks jawaban benar.
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let score = 0;
    const reviewItems = questions.map((q, i) => {
      const selected = form.querySelector(`input[name="${idPrefix}${i}"]:checked`);
      const selectedIndex = selected ? parseInt(selected.value, 10) : -1;
      const isCorrect = selectedIndex === q.a;

      if (isCorrect) {
        score += 20;
      }

      return {
        question: q.q,
        selectedAnswer: selectedIndex >= 0 ? q.o[selectedIndex] : "Belum dijawab",
        correctAnswer: q.o[q.a],
        reason: explanations[i] || "Pelajari kembali konsep dasar pada materi ini.",
        isCorrect,
      };
    });

    state[scoreKey] = score;
    if (scoreKey === "preTestScore") {
      state.preTestDone = true;
    }

    app.innerHTML = buildScoreFeedbackHtml(title, score, reviewItems);

    const nextBtn = app.querySelector("#nextBtn");
    if (nextBtn) nextBtn.addEventListener("click", () => onComplete());
  });
}
