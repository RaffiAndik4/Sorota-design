export const rupiah = (n: number) => `Rp ${n.toLocaleString('id-ID')}`

const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

/** "Sen, 1 Des · 10.00" */
export const formatSlot = (iso: string) => {
  const d = new Date(iso)
  return `${dayFmt.format(d)} · ${timeFmt.format(d)}`
}

/** "24 Nov 2026" */
export const formatDate = (iso: string) => dateFmt.format(new Date(iso))

// Jam sesi yang mungkin dibuka mentor dalam sehari
const HOURS: [number, number][] = [
  [9, 0],
  [10, 30],
  [13, 0],
  [14, 30],
  [16, 0],
  [19, 30],
]

export type DaySlots = { day: string; times: string[] }

/** Jadwal kosong mentor per tanggal: 6 hari kerja berikutnya, tiap hari 3 jam. seed membedakan jam tiap mentor. */
export function daySlots(seed: number): DaySlots[] {
  const out: DaySlots[] = []
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  while (out.length < 6) {
    d.setDate(d.getDate() + 1)
    const w = d.getDay()
    if (w === 0 || w === 6) continue
    const i = out.length
    const picks = [0, 2, 4].map((k) => HOURS[(seed + i + k) % HOURS.length]).sort((a, b) => a[0] * 60 + a[1] - (b[0] * 60 + b[1]))
    const times = picks.map(([h, m]) => {
      const s = new Date(d)
      s.setHours(h, m)
      return s.toISOString()
    })
    out.push({ day: new Date(d).toISOString(), times })
  }
  return out
}

/** Semua jadwal kosong dalam satu daftar (urut waktu). */
export const slotsFor = (seed: number) => daySlots(seed).flatMap((d) => d.times)

const weekdayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short' })
const dayNumFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'short' })
/** Bagian tanggal untuk kartu pilih tanggal: { wd: "Sen", d: "14", m: "Des" } */
export const dayParts = (iso: string) => {
  const x = new Date(iso)
  return { wd: weekdayFmt.format(x), d: dayNumFmt.format(x), m: monthFmt.format(x) }
}
/** "10.30" */
export const formatTime = (iso: string) => timeFmt.format(new Date(iso))
/** "10.30–11.30" */
export const formatRange = (iso: string, minutes: number) =>
  `${timeFmt.format(new Date(iso))}–${timeFmt.format(new Date(new Date(iso).getTime() + minutes * 60_000))}`

/** Inisial dari nama (placeholder foto) */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** Rata-rata rating selalu 1 desimal dengan koma: 4,6 · 5,0 */
export const formatRating = (n: number) => n.toFixed(1).replace('.', ',')
