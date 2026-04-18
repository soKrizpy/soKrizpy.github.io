# DISADA V4

DISADA adalah website edukasi tanggap bencana dan pertolongan pertama berbasis web. Siswa mengisi biodata sekali, lalu belajar per topik melalui video edukasi, pre-test, simulasi, dan post-test.

## Fitur Utama

- Biodata wajib via pop-up: nama lengkap, kelas, dan sekolah.
- Biodata dan progress disimpan di `localStorage`.
- Tombol `Ubah Biodata` akan mereset seluruh progress, sehingga aman dipakai bergantian pada device yang sama.
- Empat topik simulasi:
  - Gempa
  - Kebakaran
  - Luka Bakar
  - Tersedak
- Video edukasi YouTube untuk tiap topik.
- Pre-test dan post-test per topik.
- Simulasi game MakeCode Arcade untuk tiap topik.
- Mini report setelah satu topik selesai.
- Learning path 4 topik di landing page.
- Progress Summary otomatis setelah semua topik selesai.
- Unduh `Progress Summary` ke gambar PNG dari browser.

## Alur Belajar

1. Pengguna membuka website dan mengisi biodata.
2. Pengguna menonton video edukasi sesuai topik.
3. Pengguna memilih satu topik simulasi.
4. Pengguna menyelesaikan `pre-test -> game -> post-test`.
5. Sistem menampilkan mini report topik tersebut.
6. Progress tiap topik tersimpan di landing page.
7. Setelah 4 topik selesai, `Progress Summary` lengkap terbuka dan bisa diunduh sebagai PNG.

## Penyimpanan Lokal

- Profil siswa disimpan dengan key `disada-player-profile`.
- Progress topik disimpan dengan key `disada-topic-progress`.
- Mengubah biodata melalui tombol `Ubah Biodata` akan membersihkan progress lama dan memulai sesi siswa baru.

## Struktur File

- `index.html`: kerangka halaman utama.
- `css/style.css`: styling seluruh aplikasi.
- `js/main.js`: alur utama aplikasi.
- `js/state.js`: state global dan penyimpanan lokal.
- `js/video.js`: landing page, modal biodata, video, learning path, dan progress summary.
- `js/quiz.js`: pre-test dan post-test.
- `js/result.js`: mini report topik, grade, rekomendasi pedagogis, dan generator PNG summary.
- `js/game.js`: router game berdasarkan topik.
- `js/gameArcade.js`: helper umum untuk embed game MakeCode Arcade.

## Catatan Teknis

- Aplikasi masih murni frontend tanpa backend.
- PNG summary dibuat dengan `canvas` di sisi klien.
- Jika ingin dashboard guru atau penyimpanan lintas perangkat, perlu backend/database pada tahap berikutnya.
