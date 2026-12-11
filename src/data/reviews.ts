import { useAllOrders } from '../lib/ordersStore'

// Iterasi 2 (temuan T4: "tidak ada ulasan sebelumnya"). Ulasan di bawah adalah CONTOH untuk prototipe, bukan ulasan asli.
export type MentorReview = { name: string; business: string; rating: number; text: string; createdAt: string; sample?: boolean }

const d = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()

const r = (name: string, business: string, rating: number, text: string, days: number): MentorReview => ({ name, business, rating, text, createdAt: d(days), sample: true })

// Ulasan CONTOH (fiksi). Tiap mentor dapat 3–8 ulasan dari kumpulan di bawah dengan rating campuran,
// supaya rata-rata realistis (mis. 4,6) dan filter bintang bisa dicoba.
const pool: [string, string, string][] = [
  ['Rina', 'Dimsum Rumahan', 'Langkahnya jelas dan bisa langsung saya coba minggu itu juga.'],
  ['Dedi', 'Frozen Nugget', 'Mentornya paham kondisi usaha kecil, sarannya realistis.'],
  ['Nisa', 'Kue Kering Nisa', 'Hitungannya jelas, cuma waktu sesinya terasa kurang.'],
  ['Bayu', 'Seblak Bayu', 'Sekarang saya tahu apa yang harus dibenahi duluan.'],
  ['Lia', 'Risol Mayo', 'Sarannya membantu, tinggal saya jalankan.'],
  ['Hendra', 'Kopi Keliling', 'Penjelasannya runtut, contoh dokumennya membantu.'],
  ['Maya', 'Laundry Kiloan', 'Langsung dibantu bikin rencana sederhana.'],
  ['Fajar', 'Bengkel Motor', 'Isinya bagus, tapi agak banyak teori untuk usaha kecil.'],
  ['Tika', 'Kursus Jahit', 'Masukan soal harga sangat masuk akal.'],
  ['Andi', 'Bimbel Andi', 'Dapat ide baru yang langsung laku.'],
  ['Wulan', 'Kelas Baking', 'Membantu, walau saya butuh contoh yang lebih banyak.'],
  ['Eko', 'Cuci Sepatu', 'Alur kerja saat ramai jadi lebih rapi.'],
  ['Desi', 'Salon Desi', 'Pembagian tugas karyawan jadi lebih jelas.'],
  ['Gita', 'Jasa Desain', 'Cara menentukan harga jasa jadi jelas.'],
  ['Imam', 'Fotografi Produk', 'Saran mencari klien pertamanya praktis.'],
  ['Putri', 'Admin Online', 'Sesi berikutnya ingin bahas lebih dalam.'],
  ['Rudi', 'Jasa Servis AC', 'Dapat panduan sederhana yang bisa langsung dipakai.'],
  ['Yuni', 'Warung Makan Yuni', 'Ramah dan sabar menjawab pertanyaan saya.'],
]
// Pola rating per mentor (dipilih bergiliran) supaya rata-rata tiap mentor berbeda
const patterns = [
  [5, 5, 4, 5, 4],
  [5, 4, 5, 3],
  [4, 5, 5, 4],
  [5, 4, 5],
  [5, 4, 4],
  [5, 5, 5, 4, 5, 4, 5],
  [4, 4, 5, 3, 4, 5],
  [5, 5, 4, 5, 5, 5, 4, 5],
]
const mentorIds = ["bima-prasetyo", "dimas-ardiansyah", "reza-maulana", "hendra-wijaya", "fajar-nugroho", "arif-setiawan", "yoga-pratama", "andi-saputra", "rina-kusumawati", "nadia-putri", "sari-wulandari", "aisyah-rahmawati", "maya-anggraini", "fitri-handayani", "dewi-lestari"]
const samples: Record<string, MentorReview[]> = Object.fromEntries(
  mentorIds.map((id, m) => [
    id,
    patterns[m % patterns.length].map((rating, k) => {
      const [name, business, text] = pool[(m * 5 + k * 3) % pool.length]
      return r(name, business, rating, text, 6 + m * 2 + k * 11)
    }),
  ]),
)

export function useReviews(mentorId: string): MentorReview[] {
  const fromOrders = useAllOrders()
    .filter((o) => o.mentorId === mentorId && o.review)
    .map((o) => ({ name: o.name.split(' ')[0], business: o.business, ...o.review! }))
  return [...fromOrders, ...(samples[mentorId] ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function useReviewStats() {
  const orders = useAllOrders()
  return (mentorId: string) => {
    const list = [...(samples[mentorId] ?? []), ...orders.filter((o) => o.mentorId === mentorId && o.review).map((o) => o.review!)]
    if (!list.length) return { rating: undefined, count: 0 }
    return { rating: Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10, count: list.length }
  }
}
