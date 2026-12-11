import { useSyncExternalStore } from 'react'
import { DEMO_ACCOUNT } from './authStore'
import { slotsFor } from './format'

// Iterasi 2: pesanan milik akun, bayar di awal, langsung terkonfirmasi (tanpa konfirmasi mentor). Prototipe: disimpan di perangkat (localStorage).
export type OrderStatus = 'belum_dibayar' | 'dikonfirmasi' | 'selesai' | 'dibatalkan'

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
  cancelReason?: 'pengguna'
}

export const PAY_WINDOW_MS = 60 * 60 * 1000
const KEY = 'sorota.orders.v5'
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
  ]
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
    .filter((o) => o.mentorId === mentorId && ['belum_dibayar', 'dikonfirmasi'].includes(o.status))
    .map((o) => o.slot)
}
