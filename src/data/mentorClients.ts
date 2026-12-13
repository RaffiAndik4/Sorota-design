import type { CategoryId } from './mentors'

/** Riwayat satu sesi klien (data demo, tidak disimpan). */
export type ClientSession = { date: string; topic: string; status: 'selesai' | 'menunggu' | 'dikonfirmasi' | 'dibatalkan'; rating?: number; review?: string; note?: string }

export type Client = {
  id: string
  name: string
  business: string
  category: CategoryId
  city: string
  email: string
  whatsapp: string
  sessions: ClientSession[]
}

const d = (daysFromNow: number, hour = 10) => {
  const t = new Date()
  t.setDate(t.getDate() + daysFromNow)
  t.setHours(hour, 0, 0, 0)
  return t.toISOString()
}

/** Klien demo milik mentor demo (Rina), untuk halaman Klien di area mentor. */
export const demoClients: Client[] = [
  {
    id: 'kl-sari', name: 'Sari Wulandari', business: 'Dapur Sari Frozen Food', category: 'keuangan', city: 'Bandung', email: 'sari@dapursari.id', whatsapp: '0812-3344-5566',
    sessions: [
      { date: d(-40), topic: 'Menghitung harga pokok produksi', status: 'selesai', rating: 5, review: 'Penjelasannya runtut, langsung bisa dipraktikkan.', note: '1. Pisahkan biaya bahan, tenaga, dan overhead.\n2. Hitung HPP per pack, bukan per resep.' },
      { date: d(-12), topic: 'Menentukan harga jual reseller', status: 'selesai', rating: 5, review: 'Margin reseller jadi jelas.', note: 'Pakai margin 20% untuk reseller, 35% untuk eceran. Evaluasi tiap bulan.' },
      { date: d(3, 13), topic: 'Membuat laporan laba rugi sederhana', status: 'dikonfirmasi' },
    ],
  },
  {
    id: 'kl-budi', name: 'Budi Santoso', business: 'Kopi Senja', category: 'keuangan', city: 'Yogyakarta', email: 'budi@kopisenja.id', whatsapp: '0813-2211-7788',
    sessions: [
      { date: d(-25), topic: 'Memisahkan uang usaha dan pribadi', status: 'selesai', rating: 4, review: 'Bermanfaat, tapi waktunya terasa kurang.' },
      { date: d(1, 15), topic: 'Arus kas saat musim sepi', status: 'dikonfirmasi' },
    ],
  },
  {
    id: 'kl-maya', name: 'Maya Putri', business: 'Batik Maya', category: 'keuangan', city: 'Solo', email: 'maya@batikmaya.id', whatsapp: '0857-1122-3344',
    sessions: [
      { date: d(-60), topic: 'Pencatatan stok kain', status: 'selesai', rating: 5, note: 'Mulai pakai kartu stok per motif. Cek fisik tiap akhir pekan.' },
      { date: d(-33), topic: 'Pinjaman modal KUR', status: 'selesai', rating: 5, review: 'Jadi paham syarat KUR dan cicilannya.', note: 'Siapkan NIB, laporan 6 bulan, dan proyeksi cicilan maksimal 30% laba.' },
      { date: d(-5), topic: 'Rencana ekspansi ke marketplace', status: 'selesai', rating: 4 },
    ],
  },
  {
    id: 'kl-dewi', name: 'Dewi Lestari', business: 'Keripik Dewi', category: 'keuangan', city: 'Malang', email: 'dewi@keripikdewi.id', whatsapp: '0821-5566-7788',
    sessions: [{ date: d(-8), topic: 'Biaya kemasan terlalu besar', status: 'selesai', rating: 5, review: 'Dapat ide kemasan yang lebih hemat.' }],
  },
  {
    id: 'kl-andi', name: 'Andi Pratama', business: 'Laundry Bersih Kilat', category: 'keuangan', city: 'Semarang', email: 'andi@bersihkilat.id', whatsapp: '0811-9988-7766',
    sessions: [
      { date: d(-18), topic: 'Menghitung titik impas', status: 'dibatalkan' },
      { date: d(6, 9), topic: 'Menghitung titik impas', status: 'dikonfirmasi' },
    ],
  },
  {
    id: 'kl-rini', name: 'Rini Anggraini', business: 'Rini Craft', category: 'keuangan', city: 'Bekasi', email: 'rini@rinicraft.id', whatsapp: '0896-1234-5678',
    sessions: [
      { date: d(-90), topic: 'Pembukuan untuk pemula', status: 'selesai', rating: 4, note: 'Catat transaksi harian di buku kas. Rekap tiap Minggu malam.' },
    ],
  },
  {
    id: 'kl-yusuf', name: 'Yusuf Hidayat', business: 'Bakso Pak Yusuf', category: 'keuangan', city: 'Bogor', email: 'yusuf@baksopy.id', whatsapp: '0815-4455-6677',
    sessions: [
      { date: d(-3), topic: 'Gaji karyawan dan pembagian keuntungan', status: 'selesai', rating: 5 },
    ],
  },
]
