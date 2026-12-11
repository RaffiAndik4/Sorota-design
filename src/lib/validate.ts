/** Aturan isian yang dipakai di semua form. */
export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

/** Nomor HP Indonesia: 08… (10–13 digit), atau 628… / +628…. Tanda strip/spasi diabaikan. */
export const waOk = (v: string) => /^(\+62|62|0)8\d{8,11}$/.test(v.replace(/[\s-]/g, ''))

/** Pesan spesifik kenapa nomor WhatsApp belum sesuai (kosong = tidak ada pesan). */
export function waHint(v: string) {
  const d = v.replace(/\D/g, '')
  if (!d || waOk(v)) return undefined
  const local = d.startsWith('62') ? '0' + d.slice(2) : d
  if (!local.startsWith('08')) return 'Nomor WhatsApp diawali 08 atau +62'
  if (local.length < 10) return `Nomor kurang ${10 - local.length} digit lagi`
  return 'Nomor terlalu panjang. Maksimal 13 digit.'
}

/** Format nomor HP 4-4-4 saat diketik: "081234567890" → "0812-3456-7890" (sisa digit ikut di kelompok terakhir). */
export function formatPhone(v: string) {
  const plus = v.trim().startsWith('+') ? '+' : ''
  const d = v.replace(/\D/g, '').slice(0, 15)
  const parts = [d.slice(0, 4), d.slice(4, 8), d.slice(8)].filter(Boolean)
  return plus + parts.join('-')
}

/** Status penanda di kanan kolom: kosong = tanpa tanda, sesuai = centang, belum sesuai = silang. */
export const fieldStatus = (value: string, ok: boolean) => (!value.trim() ? undefined : ok ? ('ok' as const) : ('bad' as const))

/** Syarat kata sandi saat daftar, ditampilkan sebagai checklist. */
export const passwordRules = [
  { id: 'len', label: 'Minimal 8 karakter', test: (v: string) => v.length >= 8 },
  { id: 'letter', label: 'Ada huruf', test: (v: string) => /[a-zA-Z]/.test(v) },
  { id: 'number', label: 'Ada angka', test: (v: string) => /\d/.test(v) },
]
export const passwordOk = (v: string) => passwordRules.every((r) => r.test(v))

/** Kekuatan kata sandi: 0 kosong, 1 lemah, 2 sedang, 3 kuat. */
export function passwordStrength(v: string): 0 | 1 | 2 | 3 {
  if (!v) return 0
  if (!passwordOk(v)) return 1
  const extra = (v.length >= 12 ? 1 : 0) + (/[A-Z]/.test(v) && /[a-z]/.test(v) ? 1 : 0) + (/[^a-zA-Z0-9]/.test(v) ? 1 : 0)
  return extra >= 1 ? 3 : 2
}
