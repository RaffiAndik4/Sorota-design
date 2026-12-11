import { slotsFor, type DaySlots } from '../lib/format'
import { dateKey, getAvailability, getProfilePatch } from '../lib/mentorStore'

// Data mentor disalin dari desain "Sorota — Temukan Mentor Bisnis". Hanya fakta yang tertulis di desain yang dipakai.
// Yang BELUM pasti ditandai TODO: dua mentor terakhir tampil buram di desain sumber.
export const categories = [
  { id: 'keuangan', label: 'Keuangan' },
  { id: 'pemasaran', label: 'Pemasaran' },
  { id: 'menu', label: 'Menu dan Produk' },
  { id: 'operasional', label: 'Operasional' },
  { id: 'legalitas', label: 'Legalitas' },
  { id: 'strategi', label: 'Strategi Bisnis' },
] as const

export type CategoryId = (typeof categories)[number]['id']

export type Mentor = {
  id: string
  index: number
  name: string
  /** P = perempuan, L = laki-laki (untuk filter) */
  gender: 'P' | 'L'
  /** Lama pengalaman, tahun (untuk filter & urutan) */
  experienceYears: number
  headline: string
  /** Kategori utama (lencana di kartu) */
  category: CategoryId
  /** Kategori tambahan agar muncul di filter lain */
  alsoIn?: CategoryId[]
  /** Keahlian (chip) */
  topics: string[]
  /** Sektor yang didampingi */
  sectors: string[]
  summary: string
  /** Sorotan pengalaman: hanya yang tertulis di desain sumber */
  highlights: string[]
  price: number
  durationMin: number
  rating?: number
  reviews?: number
  photo: string
  /** object-position untuk memotong foto supaya wajah terlihat */
  photoPos: string
}

export const mentors: Mentor[] = [
// Data FIKSI untuk prototipe (nama, profil, harga). Foto: Unsplash, lihat docs/image-credits.md
  {
    id: 'bima-prasetyo',
    index: 0,
    name: "Bima Prasetyo, S.E.",
    gender: 'L',
    experienceYears: 8,
    headline: "Pembukuan UMKM | Arus Kas | Laporan Keuangan Sederhana",
    category: 'keuangan',
    alsoIn: ["strategi"],
    topics: ["Pembukuan", "Arus Kas", "HPP", "Laporan Keuangan"],
    sectors: ["Makanan & Minuman", "Ritel"],
    summary: "Bima membantu pemilik usaha kecil merapikan pembukuan dari nol. Fokusnya sederhana: kamu tahu untung-rugi tiap bulan tanpa perlu jadi akuntan.",
    highlights: ["8 tahun mendampingi UMKM kuliner", "Penyusun modul pembukuan untuk komunitas usaha"],
    price: 150000,
    durationMin: 60,
    photo: '/images/mentors/mentor-01.jpg',
    photoPos: '50% 30%',
  },
  {
    id: 'dimas-ardiansyah',
    index: 1,
    name: "Dimas Ardiansyah",
    gender: 'L',
    experienceYears: 6,
    headline: "Digital Marketing | Iklan Meta & TikTok | Konten Jualan",
    category: 'pemasaran',
    alsoIn: ["strategi"],
    topics: ["Iklan Meta", "TikTok Ads", "Copywriting", "Konten Jualan"],
    sectors: ["Digital / Online", "Fashion"],
    summary: "Dimas spesialis iklan berbayar untuk UMKM dengan budget kecil. Ia biasa memulai dari satu produk andalan, lalu menskalakan yang terbukti laku.",
    highlights: ["Mengelola iklan untuk 60+ brand lokal", "Pembicara kelas iklan digital UMKM"],
    price: 200000,
    durationMin: 60,
    photo: '/images/mentors/mentor-02.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'reza-maulana',
    index: 2,
    name: "Reza Maulana, M.M.",
    gender: 'L',
    experienceYears: 10,
    headline: "Strategi Bisnis | Model Bisnis | Ekspansi Cabang",
    category: 'strategi',
    alsoIn: ["keuangan"],
    topics: ["Model Bisnis", "Ekspansi", "Analisis Pesaing", "Perencanaan"],
    sectors: ["Jasa / Service", "Makanan & Minuman"],
    summary: "Reza membantu usaha yang sudah jalan untuk naik kelas: kapan buka cabang, kapan cari investor, dan apa yang harus dibenahi dulu.",
    highlights: ["Konsultan pengembangan usaha 10 tahun", "Mendampingi 30+ usaha buka cabang kedua"],
    price: 300000,
    durationMin: 60,
    photo: '/images/mentors/mentor-03.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'hendra-wijaya',
    index: 3,
    name: "Hendra Wijaya",
    gender: 'L',
    experienceYears: 12,
    headline: "Operasional Dapur | SOP | Manajemen Karyawan",
    category: 'operasional',
    alsoIn: ["menu"],
    topics: ["SOP", "Manajemen Karyawan", "Stok Bahan", "Efisiensi Dapur"],
    sectors: ["Makanan & Minuman"],
    summary: "Hendra pernah memimpin dapur restoran ramai. Sekarang ia membantu UMKM kuliner menyusun SOP supaya pesanan tetap rapi saat sedang ramai.",
    highlights: ["Mantan kepala dapur restoran 12 tahun", "Penyusun SOP untuk puluhan warung"],
    price: 125000,
    durationMin: 60,
    photo: '/images/mentors/mentor-04.jpg',
    photoPos: '50% 30%',
  },
  {
    id: 'fajar-nugroho',
    index: 4,
    name: "Fajar Nugroho",
    gender: 'L',
    experienceYears: 7,
    headline: "Branding | Kemasan Produk | Foto Produk",
    category: 'pemasaran',
    alsoIn: ["menu"],
    topics: ["Branding", "Kemasan", "Foto Produk", "Instagram"],
    sectors: ["Makanan & Minuman", "Kerajinan"],
    summary: "Fajar membantu produk UMKM tampil lebih menjual, mulai dari nama, logo, kemasan, sampai foto produk pakai HP.",
    highlights: ["Desainer kemasan untuk 100+ produk lokal", "Juri lomba kemasan UMKM daerah"],
    price: 100000,
    durationMin: 60,
    photo: '/images/mentors/mentor-05.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'arif-setiawan',
    index: 5,
    name: "Arif Setiawan, S.H.",
    gender: 'L',
    experienceYears: 9,
    headline: "Legalitas Usaha | NIB | PIRT & Halal",
    category: 'legalitas',
    topics: ["NIB", "PIRT", "Sertifikat Halal", "Merek Dagang"],
    sectors: ["Makanan & Minuman", "Jasa / Service"],
    summary: "Arif menjelaskan urusan izin usaha dengan bahasa sederhana: dokumen apa yang perlu disiapkan, urutannya, dan berapa lama prosesnya.",
    highlights: ["Pendamping proses halal dan PIRT", "Membantu 200+ UMKM mengurus NIB"],
    price: 75000,
    durationMin: 60,
    photo: '/images/mentors/mentor-06.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'yoga-pratama',
    index: 6,
    name: "Yoga Pratama",
    gender: 'L',
    experienceYears: 5,
    headline: "Penjualan Online | Marketplace | Live Selling",
    category: 'strategi',
    alsoIn: ["pemasaran"],
    topics: ["Marketplace", "Live Selling", "Optimasi Toko", "Promo"],
    sectors: ["Digital / Online", "Fashion"],
    summary: "Yoga fokus ke penjualan di marketplace dan live selling. Ia membantu mengatur toko online supaya muncul di pencarian dan rajin dibeli ulang.",
    highlights: ["Pengelola toko online dengan ribuan transaksi per bulan", "Mentor program UMKM go digital"],
    price: 175000,
    durationMin: 60,
    photo: '/images/mentors/mentor-07.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'andi-saputra',
    index: 7,
    name: "Andi Saputra, S.T.",
    gender: 'L',
    experienceYears: 9,
    headline: "Produksi | Rantai Pasok | Kontrol Kualitas",
    category: 'operasional',
    alsoIn: ["strategi"],
    topics: ["Produksi", "Rantai Pasok", "Kontrol Kualitas", "Supplier"],
    sectors: ["Kerajinan", "Ritel"],
    summary: "Andi membantu usaha produksi skala rumahan menjaga kualitas tetap sama walau pesanan bertambah, termasuk memilih supplier yang bisa diandalkan.",
    highlights: ["Pengalaman 9 tahun di bagian produksi pabrik", "Mendampingi usaha kerajinan ekspor"],
    price: 150000,
    durationMin: 60,
    photo: '/images/mentors/mentor-08.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'rina-kusumawati',
    index: 8,
    name: "Rina Kusumawati, S.E., M.M.",
    gender: 'P',
    experienceYears: 14,
    headline: "Keuangan UMKM | Modal Usaha | Pinjaman & KUR",
    category: 'keuangan',
    alsoIn: ["strategi"],
    topics: ["Modal Usaha", "KUR", "Arus Kas", "Perencanaan Keuangan"],
    sectors: ["Makanan & Minuman", "Jasa / Service"],
    summary: "Rina membantu kamu memilih sumber modal yang tepat, menghitung kemampuan cicilan, dan menyiapkan dokumen pengajuan KUR.",
    highlights: ["Mantan analis kredit usaha kecil", "Pendamping pengajuan modal untuk 150+ UMKM"],
    price: 250000,
    durationMin: 60,
    photo: '/images/mentors/mentor-09.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'nadia-putri',
    index: 9,
    name: "Nadia Putri",
    gender: 'P',
    experienceYears: 4,
    headline: "Social Media | Konten Instagram & TikTok | Personal Branding",
    category: 'pemasaran',
    topics: ["Instagram", "TikTok", "Konten Kreatif", "Personal Branding"],
    sectors: ["Fashion", "Kecantikan"],
    summary: "Nadia membantu UMKM membuat konten rutin yang tidak membosankan, dengan ide konten yang bisa dikerjakan sendiri tanpa tim besar.",
    highlights: ["Content strategist untuk brand lokal", "Mengelola akun dengan ratusan ribu pengikut"],
    price: 125000,
    durationMin: 60,
    photo: '/images/mentors/mentor-10.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'sari-wulandari',
    index: 10,
    name: "Sari Wulandari",
    gender: 'P',
    experienceYears: 10,
    headline: "Pengembangan Menu | Resep | Harga Jual",
    category: 'menu',
    alsoIn: ["operasional"],
    topics: ["Pengembangan Menu", "Standarisasi Resep", "Harga Jual", "Food Cost"],
    sectors: ["Makanan & Minuman"],
    summary: "Sari membantu kamu merancang menu yang laku dan untung: resep yang konsisten, porsi yang pas, dan harga jual yang masuk akal.",
    highlights: ["Food developer 10 tahun", "Merancang menu untuk 40+ kedai dan katering"],
    price: 150000,
    durationMin: 60,
    photo: '/images/mentors/mentor-11.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'aisyah-rahmawati',
    index: 11,
    name: "Aisyah Rahmawati, S.Pd.",
    gender: 'P',
    experienceYears: 6,
    headline: "Sertifikasi Halal | Perizinan Pangan | Pajak UMKM",
    category: 'legalitas',
    alsoIn: ["keuangan"],
    topics: ["Sertifikat Halal", "PIRT", "Pajak UMKM", "NPWP"],
    sectors: ["Makanan & Minuman", "Kecantikan"],
    summary: "Aisyah mendampingi proses sertifikasi halal dan perizinan pangan dari awal sampai terbit, termasuk dasar pajak untuk UMKM.",
    highlights: ["Pendamping proses produk halal", "Narasumber pelatihan perizinan pangan"],
    price: 50000,
    durationMin: 60,
    photo: '/images/mentors/mentor-12.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'maya-anggraini',
    index: 12,
    name: "Maya Anggraini",
    gender: 'P',
    experienceYears: 8,
    headline: "Customer Experience | Retensi Pelanggan | Program Loyalitas",
    category: 'strategi',
    alsoIn: ["pemasaran"],
    topics: ["Pelayanan Pelanggan", "Retensi", "Program Loyalitas", "Ulasan Pelanggan"],
    sectors: ["Jasa / Service", "Ritel"],
    summary: "Maya membantu usaha jasa dan ritel membuat pelanggan datang lagi lewat pelayanan yang rapi dan program loyalitas sederhana.",
    highlights: ["Manajer pengalaman pelanggan 8 tahun", "Membangun program member untuk jaringan toko"],
    price: 200000,
    durationMin: 60,
    photo: '/images/mentors/mentor-13.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'fitri-handayani',
    index: 13,
    name: "Fitri Handayani",
    gender: 'P',
    experienceYears: 11,
    headline: "Produk Kue & Frozen Food | Kemasan | Titip Jual",
    category: 'menu',
    alsoIn: ["pemasaran"],
    topics: ["Kue Kering", "Frozen Food", "Kemasan", "Titip Jual"],
    sectors: ["Makanan & Minuman"],
    summary: "Fitri memulai usaha kue dari dapur rumah. Ia berbagi cara membuat produk tahan lama, mengemasnya, dan menitipkannya ke toko.",
    highlights: ["Pemilik usaha kue rumahan sejak 2015", "Produknya dititip di 50+ toko oleh-oleh"],
    price: 75000,
    durationMin: 60,
    photo: '/images/mentors/mentor-14.jpg',
    photoPos: '50% 25%',
  },
  {
    id: 'dewi-lestari',
    index: 14,
    name: "Dewi Lestari, M.B.A.",
    gender: 'P',
    experienceYears: 11,
    headline: "Manajemen SDM | Rekrutmen | Budaya Kerja",
    category: 'operasional',
    alsoIn: ["strategi"],
    topics: ["Rekrutmen", "Gaji & Insentif", "Budaya Kerja", "Pembagian Tugas"],
    sectors: ["Jasa / Service", "Makanan & Minuman"],
    summary: "Dewi membantu pemilik usaha merekrut karyawan pertama, membuat sistem gaji yang adil, dan membagi tugas supaya tidak semua bergantung ke pemilik.",
    highlights: ["Praktisi SDM 11 tahun", "Mendampingi UMKM dengan 5\u201350 karyawan"],
    price: 225000,
    durationMin: 60,
    photo: '/images/mentors/mentor-15.jpg',
    photoPos: '50% 25%',
  },
]

/** Mentor + perubahan profil yang disimpan mentor lewat dashboard */
export const getMentor = (id: string | undefined) => {
  const m = mentors.find((x) => x.id === id)
  return m ? { ...m, ...getProfilePatch(m.id) } : undefined
}
export const mentorSlots = (m: Mentor) => slotsFor(m.index)
/**
 * Jadwal pemesanan 3 minggu mulai hari ini, dari jam kosong yang diatur mentor (Ketersediaan):
 * jam mingguan, tanggal libur, dan batas minimal jam sebelum sesi.
 */
export function mentorDays(m: Mentor): DaySlots[] {
  const a = getAvailability(m.id, m.index)
  const soon = Date.now() + a.noticeHours * 60 * 60_000
  return Array.from({ length: 21 }, (_, i) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() + i)
    const times = a.off.includes(dateKey(d))
      ? []
      : (a.weekly[d.getDay()] ?? [])
          .map((t) => {
            const s = new Date(d)
            const [h, mm] = t.split(':').map(Number)
            s.setHours(h, mm)
            return s
          })
          .filter((s) => s.getTime() > soon)
          .map((s) => s.toISOString())
    return { day: d.toISOString(), times }
  })
}
export const categoryLabel = (id: CategoryId) => categories.find((c) => c.id === id)?.label ?? id
export const inCategory = (m: Mentor, id: string) => m.category === id || (m.alsoIn ?? []).includes(id as CategoryId)
/** Hanya kategori yang punya mentor (supaya filter tidak berujung hasil kosong) */
export const activeCategories = categories.filter((c) => mentors.some((m) => inCategory(m, c.id)))
