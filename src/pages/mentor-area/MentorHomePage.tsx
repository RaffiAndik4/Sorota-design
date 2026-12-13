import { CalendarDays, ChevronRight, Inbox, Star, Video, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getMentor } from '../../data/mentors'
import { useReviewStats } from '../../data/reviews'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatRange, formatRating, rupiah } from '../../lib/format'
import { useAllOrders, type Order } from '../../lib/ordersStore'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'

const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
const shortDay = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString()

function SessionRow({ o, duration }: { o: Order; duration: number }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="w-20 shrink-0">
        <p className="text-small font-semibold text-ink tabular-nums">{formatRange(o.slot, duration).split('–')[0]}</p>
        <p className="text-caption text-muted-foreground">{isToday(o.slot) ? 'Hari ini' : shortDay.format(new Date(o.slot))}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-semibold text-ink">{o.business || o.name}</p>
        <p className="truncate text-caption text-muted-foreground">{o.need}</p>
      </div>
      {o.meetLink && (
        <a href={`https://${o.meetLink}`} target="_blank" rel="noreferrer" aria-label={`Buka Meet dengan ${o.business || o.name}`} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary-darker px-3 text-small font-semibold text-white hover:bg-primary-dark">
          <Video size={16} aria-hidden /> <span className="hidden sm:inline">Buka Meet</span>
        </a>
      )}
    </li>
  )
}

/** Beranda mentor: angka ringkas + sesi hari ini dan berikutnya. */
export default function MentorHomePage() {
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const stat = useReviewStats()(mentor.id)
  const orders = useAllOrders().filter((o) => o.mentorId === mentor.id)
  usePageTitle('Dashboard mentor')
  // Waktu acuan diambil sekali saat halaman dibuka
  const [now] = useState(() => Date.now())

  const upcoming = orders.filter((o) => o.status === 'dikonfirmasi' && new Date(o.slot).getTime() + mentor.durationMin * 60_000 > now).sort((a, b) => a.slot.localeCompare(b.slot))
  const requests = orders.filter((o) => o.status === 'menunggu').length
  const today = upcoming.filter((o) => isToday(o.slot))
  const later = upcoming.filter((o) => !isToday(o.slot)).slice(0, 5)

  const month = new Date(now).getMonth()
  const income = orders.filter((o) => (o.status === 'dikonfirmasi' || o.status === 'selesai') && new Date(o.slot).getMonth() === month).reduce((s, o) => s + o.price, 0)
  const weekEnd = now + 7 * 86_400_000
  const thisWeek = upcoming.filter((o) => new Date(o.slot).getTime() < weekEnd).length

  const cards = [
    { label: 'Sesi 7 hari ke depan', value: String(thisWeek), Icon: CalendarDays },
    { label: 'Pendapatan bulan ini', value: rupiah(income), Icon: Wallet },
    { label: 'Rating', value: stat.rating !== undefined ? `${formatRating(stat.rating)} (${stat.count})` : '–', Icon: Star },
  ]

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <p className="text-small text-muted-foreground">{dayFmt.format(new Date(now))}</p>
        <h1 className="mt-1 text-h2 text-ink">Halo, {mentor.name.split(' ')[0]}</h1>
      </div>

      {/* Tugas paling mendesak di atas: permintaan yang menunggu jawaban */}
      {requests > 0 && (
        <Link to="/mentor-area/sesi" className="flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 hover:bg-amber-100">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <Inbox size={20} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-body font-semibold text-amber-900">{requests} permintaan sesi baru</span>
            <span className="block text-small text-amber-900/80">Klien sudah membayar. Terima atau tolak sebelum batas waktunya.</span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-amber-900" aria-hidden />
        </Link>
      )}

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map(({ label, value, Icon }) => (
          <li key={label} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary-darker">
              <Icon size={20} aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-caption text-muted-foreground">{label}</p>
              <p className="truncate text-h3 text-ink">{value}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="hari-ini" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 id="hari-ini" className="text-body font-semibold text-ink">
            Sesi hari ini
          </h2>
          {today.length ? (
            <ul className="mt-1 divide-y divide-border">
              {today.map((o) => (
                <SessionRow key={o.id} o={o} duration={mentor.durationMin} />
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-small text-muted-foreground">Tidak ada sesi hari ini.</p>
          )}
        </section>

        <section aria-labelledby="berikutnya" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="berikutnya" className="text-body font-semibold text-ink">
              Sesi berikutnya
            </h2>
            <Link to="/mentor-area/sesi" className="inline-flex min-h-11 items-center gap-0.5 text-small font-semibold text-primary-darker">
              Semua <ChevronRight size={16} aria-hidden />
            </Link>
          </div>
          {later.length ? (
            <ul className="divide-y divide-border">
              {later.map((o) => (
                <SessionRow key={o.id} o={o} duration={mentor.durationMin} />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-small text-muted-foreground">Belum ada sesi terjadwal.</p>
          )}
        </section>
      </div>

      <Link to="/mentor-area/ketersediaan" className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-primary-lighter bg-primary-subtle/50 p-4 text-small text-ink hover:bg-primary-subtle">
        <span>
          <b className="font-semibold">Atur jam kosongmu</b>
          <span className="block text-caption text-muted-foreground">Jam yang kamu buka langsung bisa dipesan pelaku UMKM.</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-primary-darker" aria-hidden />
      </Link>
    </div>
  )
}
