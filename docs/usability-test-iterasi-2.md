# Panduan Usability Test Sorota — Iterasi 2

## 1. Tujuan
Mengukur apakah pemilik UMKM dapat menemukan mentor, memesan, membayar, dan mengelola sesi tanpa bantuan, lalu membandingkan hasilnya dengan iterasi 1.

## 2. Peserta (5 orang)
- Pemilik atau pengelola UMKM aktif, usia 25–50 tahun.
- Terbiasa memakai HP untuk belanja online atau m-banking.
- Belum pernah melihat Sorota.
- Usahakan bidangnya beragam: kuliner, fesyen, jasa, kerajinan, toko kelontong.

## 3. Persiapan
- Perangkat: HP peserta sendiri (utama) atau HP moderator. Tes desktop cukup 1 peserta.
- Buka link iterasi 2 **tanpa** `?demo=1`, supaya tautan "Simulasi" dan info akun contoh tidak tampil.
- Sebelum setiap peserta: hapus data situs (Pengaturan browser → Hapus data situs), supaya pesanan peserta sebelumnya tidak terbawa.
- Rekam layar dan suara (izin peserta). Siapkan stopwatch.
- Untuk T3–T8, peserta masuk dengan akun yang dibuat di T9, **atau** moderator memasukkan akun contoh `contoh@sorota.id` / `sorota123`.
- Untuk T8 (ulasan), moderator membuka halaman dengan `?demo=1` lalu menandai sesi peserta sebagai selesai sebelum tugas dimulai.

## 4. Naskah pembuka (dibacakan)
> "Terima kasih sudah mau membantu. Yang diuji adalah aplikasinya, bukan Bapak/Ibu, jadi tidak ada jawaban salah. Silakan berpikir sambil bersuara, ceritakan apa yang dilihat dan dipikirkan. Saya tidak akan membantu selama tugas, tapi Bapak/Ibu boleh berhenti kapan saja."

## 5. Tugas

| ID | Skenario (dibacakan ke peserta) | Mulai dari | Berhasil bila | Batas waktu |
|---|---|---|---|---|
| T9 | "Daftar akun baru di Sorota." | `/` | Akun dibuat dan peserta sudah masuk | 3 menit |
| T1 | "Usaha Anda warung kopi dan promosinya belum jalan. Cari mentor yang cocok, lalu buka profilnya." | `/` | Membuka profil mentor bidang Pemasaran | 2 menit |
| T2 | "Cari mentor perempuan dengan harga paling mahal Rp150 ribu." | `/mentor` | Filter jenis kelamin dan harga diterapkan | 2 menit |
| T3 | "Pesan sesi dengan mentor tadi untuk besok sore, topik promosi." | Profil mentor | Sampai di halaman instruksi pembayaran | 4 menit |
| T4 | "Ternyata jamnya bentrok. Ganti jadwalnya sebelum membayar." | Halaman pembayaran | Jadwal berubah, tidak ada pesanan ganda | 2 menit |
| T5 | "Bayar dengan Virtual Account BCA." | Halaman pembayaran | Menyalin nomor VA lalu menekan "Cek status pembayaran" | 3 menit |
| T6 | "Sesi besok sudah terjadwal. Di mana link Google Meet-nya?" | `/` | Menemukan link di Sesi saya atau Detail pesanan | 1 menit |
| T7 | "Buat pesanan baru dengan mentor lain, lalu batalkan sebelum membayar." | `/mentor` | Pesanan berstatus Dibatalkan, dan peserta paham alasannya | 3 menit |
| T8 | "Sesi Anda sudah selesai. Beri ulasan untuk mentornya." | Sesi saya | Ulasan terkirim | 2 menit |

Urutan T9 → T1 → … → T8 sengaja dibuat mengikuti perjalanan pengguna yang sebenarnya.

## 6. Yang dicatat per tugas
| Kolom | Isi |
|---|---|
| Sukses | Berhasil sendiri / berhasil dengan petunjuk / gagal |
| Waktu | Detik sampai kriteria berhasil tercapai |
| Klik salah | Jumlah ketukan ke tempat yang tidak membantu |
| SEQ | "Seberapa mudah tugas tadi?" 1 (sangat sulit) – 7 (sangat mudah) |
| Kutipan | Ucapan peserta yang menunjukkan bingung, ragu, atau senang |

## 7. Kuesioner SUS (setelah semua tugas)
Skala 1 (sangat tidak setuju) – 5 (sangat setuju).
1. Saya rasa saya akan sering memakai Sorota.
2. Sorota terasa rumit tanpa alasan.
3. Sorota mudah dipakai.
4. Saya butuh bantuan orang lain untuk bisa memakai Sorota.
5. Fitur-fitur di Sorota terasa menyatu dengan baik.
6. Ada terlalu banyak hal yang tidak konsisten di Sorota.
7. Saya rasa kebanyakan orang bisa cepat belajar memakai Sorota.
8. Sorota terasa merepotkan untuk dipakai.
9. Saya merasa yakin saat memakai Sorota.
10. Saya perlu belajar banyak hal sebelum bisa memakai Sorota.

**Skor:** butir ganjil = nilai − 1, butir genap = 5 − nilai. Jumlahkan, lalu kalikan 2,5. Hasilnya 0–100; di atas 68 berarti di atas rata-rata.

## 8. Pertanyaan penutup
1. Bagian mana yang paling membingungkan?
2. Apa yang membuat Bapak/Ibu ragu untuk membayar?
3. Kalau boleh mengubah satu hal, apa itu?

## 9. Analisis
- Hitung **task success rate** per tugas: jumlah peserta yang berhasil sendiri dibagi 5.
- Kelompokkan masalah dan beri **severity Nielsen**: 0 bukan masalah, 1 kosmetik, 2 minor, 3 mayor, 4 fatal.
- Prioritaskan perbaikan untuk masalah dengan severity 3–4 yang dialami 2 peserta atau lebih.
- Bandingkan success rate, waktu, SEQ, dan SUS dengan iterasi 1 di laporan.
