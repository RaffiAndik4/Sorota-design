import { CalendarClock, ClipboardList, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMentor } from '../../data/mentors'
import { formatDate, formatSlot } from '../../lib/format'
import { useUser } from '../../lib/authStore'
import { useOrders, type Order, type OrderStatus } from '../../lib/ordersStore'
import Avatar from '../ui/Avatar'
import ReviewDialog from './ReviewDialog'
import { Chip } from '../ui/Badge'
import ChipScroller from '../ui/ChipScroller'
import { buttonClasses } from '../ui/buttonStyles'
import StatusBadge from '../ui/StatusBadge'

// Empat tab tetap (urutan tidak berubah walau kosong), sesuai status pesanan
const tabs: { id: OrderStatus; label: string; empty: string }[] = [
  { id: 'dikonfirmasi', label: 'Akan datang', empty: 'Belum ada sesi terjadwal.' },
  { id: 'belum_dibayar', label: 'Belum bayar', empty: 'Tidak ada tagihan. Semua pesanan sudah dibayar.' },
  { id: 'selesai', label: 'Selesai', empty: 'Belum ada sesi yang selesai.' },
  { id: 'dibatalkan', label: 'Dibatalkan', empty: 'Tidak ada pesanan yang dibatalkan.' },
]

function MentorCell({ o }: { o: Order }) {
  const m = getMentor(o.mentorId)
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={m?.name ?? '?'} size={44} tone={m?.index ?? 0} src={m?.photo} pos={m?.photoPos} />
      <div className="min-w-0">
        <p className="truncate text-body font-semibold text-ink">{m?.name ?? 'Mentor'}</p>
        <p className="truncate text-caption text-muted-foreground">
          {o.id} · Dipesan {formatDate(o.createdAt)}
        </p>
      </div>
    </div>
  )
}

/** Tombol aksi per pesanan: bayar, beri ulasan (sesi selesai), atau lihat detail. */
function OrderAction({ o }: { o: Order }) {
  const [open, setOpen] = useState(false)
  const name = getMentor(o.mentorId)?.name ?? ''
  if (o.status === 'belum_dibayar')
    return (
      <Link to={`/pesanan/${o.id}/bayar`} className={buttonClasses('primary', 'md')} aria-label={`Bayar sekarang sesi ${name}`}>
        Bayar sekarang
      </Link>
    )
  if (o.status === 'selesai' && !o.review)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)} className={buttonClasses('primary', 'md')} aria-label={`Beri ulasan sesi ${name}`}>
          <Star size={16} aria-hidden /> Beri ulasan
        </button>
        {open && <ReviewDialog order={o} open={open} onClose={() => setOpen(false)} />}
      </>
    )
  return (
    <Link to={`/pesanan/${o.id}`} className={buttonClasses('secondary', 'md')} aria-label={`Lihat detail sesi ${name}`}>
      Lihat detail
    </Link>
  )
}

/** Rating yang sudah diberikan, tampil kecil di kartu/tabel. */
function GivenRating({ o }: { o: Order }) {
  if (!o.review) return null
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Ulasanmu: ${o.review.rating} bintang`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={14} className={n <= o.review!.rating ? 'fill-amber-400 text-amber-500' : 'text-input'} aria-hidden />
      ))}
    </span>
  )
}

/** Daftar booking sesi ("Sesi saya"): tabel di layar sedang ke atas, kartu di HP. */
export default function OrdersList() {
  const user = useUser()
  const orders = useOrders(user?.email)
  // Buka tab yang perlu tindakan dulu: tagihan belum bayar, lalu sesi terdekat
  const [filter, setFilter] = useState<OrderStatus>(() => (orders.some((o) => o.status === 'belum_dibayar') ? 'belum_dibayar' : 'dikonfirmasi'))

  const counts = useMemo(() => {
    const c: Partial<Record<OrderStatus, number>> = {}
    // Menunggu mentor ikut di tab Akan datang
    orders.forEach((o) => {
      const k = o.status === 'menunggu' ? 'dikonfirmasi' : o.status
      c[k] = (c[k] ?? 0) + 1
    })
    return c
  }, [orders])
  const shown = useMemo(() => {
    const list = orders.filter((o) => o.status === filter || (filter === 'dikonfirmasi' && o.status === 'menunggu'))
    // Akan datang & belum bayar: jadwal terdekat dulu. Selesai & dibatalkan: terbaru dulu.
    const asc = filter === 'dikonfirmasi' || filter === 'belum_dibayar'
    return [...list].sort((a, b) => (asc ? 1 : -1) * (new Date(a.slot).getTime() - new Date(b.slot).getTime()))
  }, [orders, filter])
  const tab = tabs.find((t) => t.id === filter)!

  if (orders.length === 0) {
    return (
      <div aria-label="Sesi saya" className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary-subtle text-primary-darker">
          <ClipboardList size={28} strokeWidth={1.75} aria-hidden />
        </div>
        <h2 className="text-h3 text-ink">Belum ada sesi</h2>
        <p className="text-small text-muted-foreground">Pilih mentor yang paling nyambung sama masalah bisnismu, lalu pesan sesi pertamamu.</p>
        <Link to="/mentor" className={`${buttonClasses('primary', 'md')} mt-2`}>
          Cari mentor
        </Link>
      </div>
    )
  }

  return (
    <div aria-label="Sesi saya" className="min-w-0">
      {/* Bungkus flex seperti filter kategori di Eksplor, supaya lebar baris chip terkunci ke layar dan bisa digeser */}
      <div className="flex min-w-0 flex-col">
      <ChipScroller label="Saring berdasarkan status" watch={filter}>
        <ul className="flex w-max gap-2">
          {tabs.map((t) => (
            <li key={t.id} className="snap-start">
              <Chip selected={filter === t.id} onClick={() => setFilter(t.id)}>
                {t.label}
                {counts[t.id] ? ` (${counts[t.id]})` : ''}
              </Chip>
            </li>
          ))}
        </ul>
      </ChipScroller>
      </div>
      {shown.length === 0 && <p className="mt-5 rounded-2xl border border-dashed border-border py-10 text-center text-small text-muted-foreground">{tab.empty}</p>}

      {/* Tabel di layar sedang ke atas */}
      <div className={`mt-5 hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm ${shown.length ? "md:block" : ""}`}>
        <table className="w-full text-left text-small">
          <caption className="sr-only">Daftar pesanan sesi mentoring</caption>
          <thead className="border-b border-border bg-muted/60 text-caption text-muted-foreground">
            <tr>
              <th scope="col" className="px-6 py-3 font-medium">
                Mentor
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Jadwal sesi
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-right font-medium">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((o) => (
              <tr key={o.id} className="transition-colors hover:bg-muted/40">
                <td className="max-w-xs px-6 py-4">
                  <MentorCell o={o} />
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-ink">{formatSlot(o.slot)}</td>
                <td className="px-4 py-4">
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={o.status} />
                    <GivenRating o={o} />
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <OrderAction o={o} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Kartu di HP */}
      <ul className="mt-5 flex flex-col gap-3 md:hidden">
        {shown.map((o) => (
          <li key={o.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <MentorCell o={o} />
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2 text-small font-medium text-ink">
              <CalendarClock size={16} strokeWidth={1.75} className="shrink-0 text-primary-darker" aria-hidden />
              {formatSlot(o.slot)}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex flex-col items-start gap-1">
                <StatusBadge status={o.status} />
                <GivenRating o={o} />
              </div>
              <OrderAction o={o} />
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-center text-caption text-muted-foreground">
        Status terbaru juga dikabarkan lewat WhatsApp dan email.
      </p>
    </div>
  )
}
