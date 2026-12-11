import { Check, ChevronDown, Copy, MessageCircle, Video } from 'lucide-react'
import { useState } from 'react'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatRange } from '../../lib/format'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'
import { updateOrder, useAllOrders, type Order } from '../../lib/ordersStore'

type Tab = 'mendatang' | 'selesai' | 'dibatalkan'
const tabs: { id: Tab; label: string }[] = [
  { id: 'mendatang', label: 'Mendatang' },
  { id: 'selesai', label: 'Selesai' },
  { id: 'dibatalkan', label: 'Dibatalkan' },
]

const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
const dayKey = (iso: string) => new Date(iso).toDateString()

function SessionCard({ o, duration, past }: { o: Order; duration: number; past: boolean }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const link = o.meetLink ? `https://${o.meetLink}` : ''
  const wa = `https://wa.me/${o.whatsapp.replace(/\D/g, '').replace(/^0/, '62')}`

  return (
    <li className="rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-3 p-4">
        <div className="w-24 shrink-0">
          <p className="text-small font-semibold text-ink tabular-nums">{formatRange(o.slot, duration)}</p>
          <p className="text-caption text-muted-foreground">WIB</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-small font-semibold text-ink">{o.business || o.name}</p>
          <p className="truncate text-caption text-muted-foreground">{o.need}</p>
        </div>
        {o.status === 'dikonfirmasi' && link && (
          <a href={link} target="_blank" rel="noreferrer" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-primary-darker px-3 text-small font-semibold text-white hover:bg-primary-dark">
            <Video size={16} aria-hidden /> <span className="hidden sm:inline">Buka Meet</span>
          </a>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? 'Tutup detail' : 'Lihat detail'}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted"
        >
          <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      </div>

      {open && (
        <div className="flex flex-col gap-3 border-t border-border p-4 text-small">
          <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-2">
            <dt className="text-muted-foreground">Nama</dt>
            <dd className="text-ink">{o.name}</dd>
            <dt className="text-muted-foreground">Usaha</dt>
            <dd className="text-ink">{o.business || '–'}</dd>
            <dt className="text-muted-foreground">Topik</dt>
            <dd className="text-ink">{o.need}</dd>
            <dt className="text-muted-foreground">Kode</dt>
            <dd className="text-ink">{o.id}</dd>
          </dl>
          <div className="flex flex-wrap gap-2">
            {link && o.status === 'dikonfirmasi' && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(link)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border px-3 font-medium text-ink hover:bg-muted"
              >
                {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {copied ? 'Tersalin' : 'Salin link Meet'}
              </button>
            )}
            <a href={wa} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border px-3 font-medium text-ink hover:bg-muted">
              <MessageCircle size={16} aria-hidden /> Chat WhatsApp
            </a>
            {o.status === 'dikonfirmasi' && past && (
              <button type="button" onClick={() => updateOrder(o.id, { status: 'selesai' })} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-primary-darker px-3 font-semibold text-primary-darker hover:bg-primary-subtle">
                <Check size={16} aria-hidden /> Tandai selesai
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  )
}

/** Semua sesi mentor, dikelompokkan per tanggal. Tab: Mendatang / Selesai / Dibatalkan. */
export default function MentorSessionsPage() {
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const orders = useAllOrders().filter((o) => o.mentorId === mentor.id && o.status !== 'belum_dibayar')
  const [tab, setTab] = useState<Tab>('mendatang')
  const [now] = useState(() => Date.now())
  usePageTitle('Sesi')

  const end = (o: Order) => new Date(o.slot).getTime() + mentor.durationMin * 60_000
  const byTab: Record<Tab, Order[]> = {
    // Sesi terkonfirmasi tetap di "Mendatang" sampai ditandai selesai
    mendatang: orders.filter((o) => o.status === 'dikonfirmasi').sort((a, b) => a.slot.localeCompare(b.slot)),
    selesai: orders.filter((o) => o.status === 'selesai').sort((a, b) => b.slot.localeCompare(a.slot)),
    dibatalkan: orders.filter((o) => o.status === 'dibatalkan').sort((a, b) => b.slot.localeCompare(a.slot)),
  }
  const list = byTab[tab]
  const groups = list.reduce<{ key: string; items: Order[] }[]>((acc, o) => {
    const k = dayKey(o.slot)
    const g = acc.find((x) => x.key === k)
    if (g) g.items.push(o)
    else acc.push({ key: k, items: [o] })
    return acc
  }, [])

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <h1 className="text-h2 text-ink">Sesi</h1>

      <div role="tablist" aria-label="Status sesi" className="flex gap-1 rounded-xl bg-card p-1 ring-1 ring-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-small font-medium transition-colors ${tab === t.id ? 'bg-primary-subtle text-primary-darker' : 'text-muted-foreground hover:text-ink'}`}
          >
            {t.label}
            <span className="rounded-full bg-muted px-1.5 text-caption tabular-nums">{byTab[t.id].length}</span>
          </button>
        ))}
      </div>

      {groups.length ? (
        groups.map((g) => (
          <section key={g.key} aria-label={dayFmt.format(new Date(g.items[0].slot))}>
            <h2 className="mb-2 text-small font-semibold text-muted-foreground">
              {g.key === new Date(now).toDateString() ? 'Hari ini · ' : ''}
              {dayFmt.format(new Date(g.items[0].slot))}
            </h2>
            <ul className="flex flex-col gap-2">
              {g.items.map((o) => (
                <SessionCard key={o.id} o={o} duration={mentor.durationMin} past={end(o) < now} />
              ))}
            </ul>
          </section>
        ))
      ) : (
        <p className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-small text-muted-foreground">
          {tab === 'mendatang' ? 'Belum ada sesi terjadwal. Buka lebih banyak jam di Ketersediaan.' : 'Belum ada sesi di sini.'}
        </p>
      )}
    </div>
  )
}
