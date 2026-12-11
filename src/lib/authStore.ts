import { useSyncExternalStore } from 'react'

// Iterasi 2: pemesanan wajib masuk akun (email atau Google). Prototipe tanpa backend: akun disimpan di perangkat.
export type User = {
  name: string
  email: string
  business: string
  whatsapp: string
  provider: 'email' | 'google'
}

type Account = User & { password?: string }

const USER_KEY = 'sorota.user.v1'
const ACCOUNTS_KEY = 'sorota.accounts.v1'
const listeners = new Set<() => void>()
let cache: User | null | undefined

// Akun contoh untuk pengujian (punya riwayat sesi contoh).
export const DEMO_ACCOUNT: Account = {
  name: 'Pengguna Contoh',
  email: 'contoh@sorota.id',
  business: 'Toko Minuman Contoh',
  whatsapp: '081200000000',
  provider: 'email',
  password: 'sorota123',
}

function accounts(): Account[] {
  try {
    const list = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? '[]') as Account[]
    return list.some((a) => a.email === DEMO_ACCOUNT.email) ? list : [DEMO_ACCOUNT, ...list]
  } catch {
    return [DEMO_ACCOUNT]
  }
}

function saveAccounts(list: Account[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list))
  } catch {
    /* abaikan */
  }
}

function read(): User | null {
  if (cache !== undefined) return cache
  try {
    const raw = localStorage.getItem(USER_KEY)
    cache = raw ? (JSON.parse(raw) as User) : null
  } catch {
    cache = null
  }
  return cache
}

function setUser(u: User | null) {
  cache = u
  try {
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u))
    else localStorage.removeItem(USER_KEY)
  } catch {
    /* abaikan */
  }
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useUser = () => useSyncExternalStore(subscribe, read, read)

const strip = ({ password: _p, ...u }: Account): User => u

/** Masuk dengan email + kata sandi. Mengembalikan pesan error bila gagal. */
export function login(email: string, password: string): string | null {
  const acc = accounts().find((a) => a.email.toLowerCase() === email.trim().toLowerCase())
  if (!acc) return 'Email ini belum terdaftar. Periksa lagi ejaannya, atau pilih Daftar untuk membuat akun.'
  if (acc.provider === 'google') return 'Akun ini dibuat lewat Google. Pilih "Lanjut dengan Google".'
  if (acc.password !== password) return 'Kata sandi belum cocok. Coba ketik ulang, perhatikan huruf besar-kecil.'
  setUser(strip(acc))
  return null
}

export function register(input: Omit<User, 'provider'> & { password: string }): string | null {
  const list = accounts()
  if (list.some((a) => a.email.toLowerCase() === input.email.trim().toLowerCase()))
    return 'Email ini sudah terdaftar. Pilih Masuk untuk memakai akun tersebut.'
  const acc: Account = { ...input, email: input.email.trim(), provider: 'email' }
  saveAccounts([...list, acc])
  setUser(strip(acc))
  return null
}

/** Simulasi "Lanjut dengan Google": di produk sebenarnya muncul jendela pilih akun Google. */
export function loginWithGoogle(email: string, name: string) {
  const list = accounts()
  let acc = list.find((a) => a.email.toLowerCase() === email.toLowerCase())
  if (!acc) {
    acc = { name, email, business: '', whatsapp: '', provider: 'google' }
    saveAccounts([...list, acc])
  }
  setUser(strip(acc))
}

export function updateProfile(patch: Partial<Omit<User, 'email' | 'provider'>>) {
  const u = read()
  if (!u) return
  const next = { ...u, ...patch }
  saveAccounts(accounts().map((a) => (a.email === u.email ? { ...a, ...patch } : a)))
  setUser(next)
}

export const logout = () => setUser(null)
