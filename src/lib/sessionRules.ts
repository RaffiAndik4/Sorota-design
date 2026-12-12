import { CalendarX2, Clock3, Hourglass, ShieldCheck, type LucideIcon } from 'lucide-react'

/** Aturan sesi online: kehadiran & pembatalan. Dipakai sebelum bayar (pop-up) dan di Detail pesanan. */
export const CANCEL_LIMIT_MS = 2 * 60 * 60_000

export const sessionRules: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Clock3, title: 'Masuk tepat waktu', text: 'Siapkan pertanyaan dan data usahamu.' },
  { Icon: Hourglass, title: 'Mentor menunggu 10 menit', text: 'Lewat dari itu, sesi dianggap selesai.' },
  { Icon: CalendarX2, title: 'Batal paling lambat H-2 jam', text: 'Lebih dari itu, sesi tidak bisa dibatalkan.' },
  { Icon: ShieldCheck, title: 'Dana aman', text: 'Kembali penuh jika mentor batal atau tidak hadir.' },
]
