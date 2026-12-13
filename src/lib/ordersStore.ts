import { useSyncExternalStore } from 'react'
import { DEMO_ACCOUNT } from './authStore'
import { slotsFor } from './format'

// Iterasi 2: bayar di awal, lalu mentor menerima/menolak. Ditolak atau tidak dijawab = dana kembali penuh. Prototipe: disimpan di perangkat (localStorage).
export type OrderStatus = 'belum_dibayar' | 'menunggu' | 'dikonfirmasi' | 'selesai' | 'dibatalkan'

export type Review = { rating: number; text: string; createdAt: string }

export type Order = {
  id: string
  owner: string
  mentorId: string
  createdAt: string
  /** Batas bayar (status belum_dibayar), 1 jam setelah pesanan dibuat */
  payBefore: string
  /** Kapan tagihan dibuat (tombol Bayar). Batas bayar 1 jam dihitung dari sini. */
  billedAt?: string
  status: OrderStatus
  name: string
  business: string
  email: string
  whatsapp: string
  need: string
  slot: string
  price: number
  payMethod?: string
  meetLink?: string
  review?: Review
  /** Alasan batal: dibatalkan pengguna, atau otomatis karena lewat batas bayar (kosong) */
  cancelReason?: 'pengguna' | 'mentor' | 'mentor_telat'
  /** Alasan mentor menolak (ditampilkan ke pengguna) */
  declineReason?: string
  /** Catatan & langkah lanjut dari mentor setelah sesi (dibaca pengguna di detail pesanan) */
  mentorNote?: string
}

export const PAY_WINDOW_MS = 60 * 60 * 1000
const KEY = 'sorota.orders.v6'
const listeners = new Set<() => void>()
let cache: Order[] | null = null

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString()

function seed(): Order[] {
  const base = {
    owner: DEMO_ACCOUNT.email,
    name: DEMO_ACCOUNT.name,
    business: DEMO_ACCOUNT.business,
    email: DEMO_ACCOUNT.email,
    whatsapp: DEMO_ACCOUNT.whatsapp,
    payMethod: 'QRIS',
  }
  return [
    { ...base, id: 'SRT-A1B2', mentorId: 'rina-kusumawati', createdAt: daysAgo(1), payBefore: daysAgo(1), status: 'dikonfirmasi', meetLink: 'meet.google.com/kpt-rvha-xme', need: 'Ingin menghitung harga pokok frozen food.', slot: slotsFor(0)[0], price: 250000 },
    { ...base, id: 'SRT-C3D4', mentorId: 'arif-setiawan', createdAt: daysAgo(5), payBefore: daysAgo(5), status: 'dikonfirmasi', need: 'Ingin mendirikan CV untuk usaha minuman.', slot: slotsFor(1)[1], price: 75000, meetLink: 'meet.google.com/abc-defg-hij' },
    { ...base, id: 'SRT-G7H8', mentorId: 'hendra-wijaya', createdAt: daysAgo(23), payBefore: daysAgo(23), status: 'selesai', need: 'Alur kerja usaha sering berantakan saat ramai.', slot: daysAgo(20), price: 125000 },
    ...mentorDemo(),
  ]
}

/** Pesanan klien lain untuk mentor demo (Rina), supaya area mentor punya isi: permintaan, terjadwal, riwayat, batal. */
function mentorDemo(): Order[] {
  const at = (daysFromNow: number, hour: number) => {
    const t = new Date()
    t.setDate(t.getDate() + daysFromNow)
    t.setHours(hour, 0, 0, 0)
    return t.toISOString()
  }
  const p = (id: string, name: string, business: string, wa: string, need: string, slot: string, status: OrderStatus, extra: Partial<Order> = {}): Order => ({
    id, owner: `${id.toLowerCase()}@contoh.id`, mentorId: 'rina-kusumawati', createdAt: daysAgo(2), payBefore: daysAgo(2), billedAt: daysAgo(2),
    status, name, business, email: `${id.toLowerCase()}@contoh.id`, whatsapp: wa, need, slot, price: 250000, payMethod: 'QRIS', ...extra,
  })
  return [
    p('SRT-R101', 'Lina Marlina', 'Roti Lina Homemade', '0812-7788-1100', 'Harga jual roti naik, takut pelanggan kabur.', at(2, 10), 'menunggu', { createdAt: new Date(Date.now() - 40 * 60_000).toISOString() }),
    p('SRT-R102', 'Fajar Nugroho', 'Fajar Sablon', '0813-6655-4433', 'Ingin memisahkan keuangan usaha dan pribadi.', at(3, 14), 'menunggu', { createdAt: new Date(Date.now() - 3 * 3600_000).toISOString() }),
    p('SRT-R103', 'Nur Aisyah', 'Hijab Aisyah', '0857-3344-9988', 'Stok menumpuk, uang tertahan di barang.', at(5, 9), 'menunggu', { createdAt: new Date(Date.now() - 20 * 3600_000).toISOString() }),
    p('SRT-R104', 'Hendro Saputra', 'Warung Sate Hendro', '0821-1100-2233', 'Menghitung modal untuk buka cabang kedua.', at(1, 13), 'dikonfirmasi', { meetLink: 'meet.google.com/htr-qwpa-zxe' }),
    p('SRT-R105', 'Tika Rahayu', 'Tika Catering', '0896-5544-3322', 'Membuat anggaran bulanan catering.', at(4, 16), 'dikonfirmasi', { meetLink: 'meet.google.com/tkr-mnbv-plo' }),
    p('SRT-R106', 'Agus Salim', 'Agus Bengkel Motor', '0815-9988-1122', 'Pembukuan bengkel masih manual.', at(-6, 10), 'selesai', { meetLink: 'meet.google.com/ags-poiu-ytr', review: { rating: 5, text: 'Langsung paham cara catat kas harian.', createdAt: daysAgo(5) }, mentorNote: 'Pakai buku kas 3 kolom: masuk, keluar, saldo. Rekap tiap Sabtu.' }),
    p('SRT-R107', 'Wulan Sari', 'Wulan Florist', '0812-4433-6677', 'Menentukan harga buket untuk musim wisuda.', at(-10, 15), 'selesai', { meetLink: 'meet.google.com/wls-lkjh-gfd', review: { rating: 4, text: 'Bermanfaat, mau sesi lanjutan.', createdAt: daysAgo(9) } }),
    p('SRT-R108', 'Rudi Hartono', 'Rudi Elektronik', '0813-2255-8899', 'Piutang pelanggan menumpuk.', at(-3, 11), 'dibatalkan', { cancelReason: 'pengguna' }),
    p('SRT-R109', 'Sinta Dewi', 'Sinta Skincare', '0857-6677-1122', 'Strategi diskon tanpa rugi.', at(-1, 9), 'dibatalkan', { cancelReason: 'mentor', declineReason: 'Jadwal bentrok' }),
  ]
}

/** Batas mentor menjawab permintaan: 2 jam sebelum sesi. Lewat dari itu otomatis batal dan dana kembali. */
export const RESPOND_BEFORE_MS = 2 * 60 * 60_000
export const respondBy = (o: Pick<Order, 'slot'>) => new Date(new Date(o.slot).getTime() - RESPOND_BEFORE_MS)

const meetCode = () => {
  const c = () => Math.random().toString(36).slice(2, 5)
  return `meet.google.com/${c()}-${c()}${c().slice(0, 1)}-${c()}`
}

/** Mentor menerima: sesi terjadwal dan link Meet dibuat. */
export function acceptOrder(id: string) {
  updateOrder(id, { status: 'dikonfirmasi', meetLink: meetCode() })
}

/** Mentor menolak: sesi batal, dana pengguna dikembalikan penuh. */
export function declineOrder(id: string, reason: string) {
  updateOrder(id, { status: 'dibatalkan', cancelReason: 'mentor', declineReason: reason })
}

/** Status otomatis: belum dibayar lewat batas = dibatalkan; sesi terjadwal yang jam selesainya sudah lewat = selesai. */
// Durasi sesi standar 60 menit
const SESSION_MS = 60 * 60_000

function expire(list: Order[]) {
  const now = Date.now()
  let changed = false
  const next = list.map((o) => {
    if (o.status === 'belum_dibayar' && new Date(o.payBefore).getTime() < now) {
      changed = true
      return { ...o, status: 'dibatalkan' as const }
    }
    if (o.status === 'menunggu' && respondBy(o).getTime() < now) {
      changed = true
      return { ...o, status: 'dibatalkan' as const, cancelReason: 'mentor_telat' as const }
    }
    if (o.status === 'dikonfirmasi' && new Date(o.slot).getTime() + SESSION_MS < now) {
      changed = true
      return { ...o, status: 'selesai' as const }
    }
    return o
  })
  return changed ? next : list
}

function persist(list: Order[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* penyimpanan penuh/diblokir: tetap simpan di memori */
  }
}

function read(): Order[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = expire(raw ? (JSON.parse(raw) as Order[]) : seed())
    persist(cache)
  } catch {
    cache = seed()
  }
  return cache
}

function write(next: Order[]) {
  cache = next
  persist(next)
  listeners.forEach((l) => l())
}

// Periksa batas bayar tiap 30 detik selama halaman terbuka
if (typeof window !== 'undefined') {
  window.setInterval(() => {
    const cur = read()
    const next = expire(cur)
    if (next !== cur) write(next)
  }, 30_000)
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useAllOrders = () => useSyncExternalStore(subscribe, read, read)
export const useOrders = (owner: string | undefined) => useAllOrders().filter((o) => o.owner === owner)
export const useOrder = (id: string | undefined) => useAllOrders().find((o) => o.id === id)

export function addOrder(input: Pick<Order, 'owner' | 'mentorId' | 'name' | 'business' | 'email' | 'whatsapp' | 'need' | 'slot' | 'price'>): Order {
  const now = Date.now()
  const order: Order = {
    ...input,
    id: `SRT-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    createdAt: new Date(now).toISOString(),
    payBefore: new Date(now + PAY_WINDOW_MS).toISOString(),
    status: 'belum_dibayar',
  }
  write([order, ...read()])
  return order
}

export function updateOrder(id: string, patch: Partial<Order>) {
  write(read().map((o) => (o.id === id ? { ...o, ...patch } : o)))
}

/** Slot yang sudah dipesan orang lain (belum dibayar/terkonfirmasi) tidak bisa dipilih lagi. */
/** Tombol Bayar: simpan metode, buat tagihan, dan mulai hitung mundur 1 jam (sekali saja; ganti metode tidak menambah waktu). */
export function createBill(id: string, payMethod: string) {
  const o = read().find((x) => x.id === id)
  if (!o) return
  const now = Date.now()
  updateOrder(id, o.billedAt ? { payMethod } : { payMethod, billedAt: new Date(now).toISOString(), payBefore: new Date(now + PAY_WINDOW_MS).toISOString() })
}

export function takenSlots(mentorId: string) {
  return read()
    .filter((o) => o.mentorId === mentorId && ['belum_dibayar', 'menunggu', 'dikonfirmasi'].includes(o.status))
    .map((o) => o.slot)
}
