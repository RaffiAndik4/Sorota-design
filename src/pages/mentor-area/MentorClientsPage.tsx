import { ArrowLeft, ArrowUpDown, Mail, MessageCircle, NotebookPen, Search, Star, Users, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import Avatar from '../../components/ui/Avatar'
import Modal from '../../components/ui/Modal'
import { demoClients, type Client, type ClientSession } from '../../data/mentorClients'
import { categoryLabel, getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'
import { useAllOrders } from '../../lib/ordersStore'

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const fmt = (iso?: string) => (iso ? dateFmt.format(new Date(iso)) : '–')

type Sort = 'terbaru' | 'terbanyak' | 'nama'
const sortLabel: Record<Sort, string> = { terbaru: 'Sesi terbaru', terbanyak: 'Sesi terbanyak', nama: 'Nama A–Z' }

/** Ringkasan per klien, dihitung dari riwayat sesinya. */
function summarize(c: Client) {
  const done = c.sessions.filter((s) => s.status === 'selesai')
  const rated = done.filter((s) => s.rating)
  const past = c.sessions.filter((s) => new Date(s.date).getTime() <= Date.now() && s.status !== 'dibatalkan')
  const upcoming = c.sessions.filter((s) => s.status === 'dikonfirmasi' && new Date(s.date).getTime() > Date.now()).sort((a, b) => a.date.localeCompare(b.date))[0]
  return {
    done: done.length,
    last: past.sort((a, b) => b.date.localeCompare(a.date))[0]?.date,
    upcoming,
    rating: rated.length ? rated.reduce((n, s) => n + (s.rating ?? 0), 0) / rated.length : undefined,
    noNote: done.filter((s) => !s.note).length,
  }
}

const wa = (c: Client) => `https://wa.me/${c.whatsapp.replace(/\D/g, '').replace(/^0/, '62')}`

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-small font-semibold text-ink tabular-nums">
      <Star size={14} className="fill-amber-400 text-amber-500" aria-hidden /> {value.toFixed(1)}
    </span>
  )
}

const statusChip: Record<ClientSession['status'], string> = {
  selesai: 'bg-muted text-muted-foreground',
  menunggu: 'bg-amber-100 text-amber-800',
  dikonfirmasi: 'bg-primary-subtle text-primary-darker',
  dibatalkan: 'bg-red-50 text-red-700',
}
const statusText: Record<ClientSession['status'], string> = { selesai: 'Selesai', menunggu: 'Menunggu jawabanmu', dikonfirmasi: 'Terjadwal', dibatalkan: 'Dibatalkan' }

/** Panel detail: profil, kontak, ringkasan, dan riwayat sesi beserta catatanmu. */
function ClientDetail({ c, onClose }: { c: Client; onClose?: () => void }) {
  const s = summarize(c)
  const history = [...c.sessions].sort((a, b) => b.date.localeCompare(a.date))
  const contact = 'inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-ink hover:bg-muted'
  return (
    <div className="flex flex-col gap-5">
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Tutup detail klien" className="hidden size-9 items-center justify-center self-end rounded-full text-muted-foreground hover:bg-muted lg:inline-flex">
          <X size={18} aria-hidden />
        </button>
      )}
      <div className="flex flex-col items-center gap-2 text-center">
        <Avatar name={c.name} size={72} tone={c.name.length} />
        <div>
          <p className="text-body font-semibold text-ink">{c.business}</p>
          <p className="text-small text-muted-foreground">{c.name} · {c.city}</p>
        </div>
        <div className="mt-1 flex gap-2">
          <a href={wa(c)} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${c.name}`} className={contact}>
            <MessageCircle size={18} aria-hidden />
          </a>
          <a href={`mailto:${c.email}`} aria-label={`Email ${c.name}`} className={contact}>
            <Mail size={18} aria-hidden />
          </a>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-muted/60 p-2.5">
          <dt className="text-caption text-muted-foreground">Sesi selesai</dt>
          <dd className="text-body font-semibold text-ink tabular-nums">{s.done}</dd>
        </div>
        <div className="rounded-xl bg-muted/60 p-2.5">
          <dt className="text-caption text-muted-foreground">Rating</dt>
          <dd className="text-body font-semibold text-ink">{s.rating ? <Stars value={s.rating} /> : '–'}</dd>
        </div>
        <div className="rounded-xl bg-muted/60 p-2.5">
          <dt className="text-caption text-muted-foreground">Berikutnya</dt>
          <dd className="text-small font-semibold text-ink">{s.upcoming ? fmt(s.upcoming.date).replace(/ \d{4}$/, '') : '–'}</dd>
        </div>
      </dl>

      <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-2 text-small">
        <dt className="text-muted-foreground">Kategori</dt>
        <dd className="text-ink">{categoryLabel(c.category)}</dd>
        <dt className="text-muted-foreground">WhatsApp</dt>
        <dd className="text-ink tabular-nums">{c.whatsapp}</dd>
        <dt className="text-muted-foreground">Email</dt>
        <dd className="break-all text-ink">{c.email}</dd>
      </dl>

      <section aria-labelledby={`riwayat-${c.id}`}>
        <h3 id={`riwayat-${c.id}`} className="mb-2 text-small font-semibold text-ink">Riwayat sesi</h3>
        <ol className="flex flex-col gap-2">
          {history.map((h, i) => (
            <li key={i} className="flex flex-col gap-1.5 rounded-xl border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-caption text-muted-foreground">{fmt(h.date)}</span>
                <span className={`rounded-full px-2 py-0.5 text-caption font-semibold ${statusChip[h.status]}`}>{statusText[h.status]}</span>
              </div>
              <p className="text-small font-medium text-ink">{h.topic}</p>
              {h.rating && (
                <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
                  <Stars value={h.rating} /> {h.review && <span className="italic">“{h.review}”</span>}
                </p>
              )}
              {h.note ? (
                <p className="rounded-lg bg-primary-subtle/60 p-2 text-caption whitespace-pre-line text-ink">
                  <span className="font-semibold">Catatanmu: </span>
                  {h.note}
                </p>
              ) : (
                h.status === 'selesai' && (
                  <p className="flex items-center gap-1.5 text-caption text-amber-800">
                    <NotebookPen size={14} aria-hidden /> Belum ada catatan
                  </p>
                )
              )}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

/** Klien: tabel + panel detail (master–detail). HP: daftar kartu, detail muncul dari bawah. */
export default function MentorClientsPage() {
  usePageTitle('Klien')
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const orders = useAllOrders()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('terbaru')
  const [selId, setSelId] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  // Klien demo + klien dari pesanan nyata di prototipe (dikelompokkan per email)
  const clients = useMemo(() => {
    const fromOrders = new Map<string, Client>()
    for (const o of orders) {
      if (o.mentorId !== mentor.id || o.status === 'belum_dibayar') continue
      const c = fromOrders.get(o.email) ?? { id: `kl-${o.email}`, name: o.name, business: o.business || o.name, category: mentor.category, city: '–', email: o.email, whatsapp: o.whatsapp, sessions: [] }
      c.sessions.push({ date: o.slot, topic: o.need, status: o.status as ClientSession['status'], rating: o.review?.rating, review: o.review?.text, note: o.mentorNote })
      fromOrders.set(o.email, c)
    }
    return [...fromOrders.values(), ...demoClients]
  }, [orders, mentor.id, mentor.category])

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    const list = clients
      .map((c) => ({ c, s: summarize(c) }))
      .filter(({ c }) => !t || [c.name, c.business, c.city, ...c.sessions.map((s) => s.topic)].some((v) => v.toLowerCase().includes(t)))
    return list.sort((a, b) =>
      sort === 'nama' ? a.c.business.localeCompare(b.c.business) : sort === 'terbanyak' ? b.s.done - a.s.done : (b.s.last ?? '').localeCompare(a.s.last ?? ''),
    )
  }, [clients, q, sort])

  const selected = rows.find((r) => r.c.id === selId)?.c ?? (selId === null ? rows[0]?.c : undefined)
  const open = (id: string) => {
    setSelId(id)
    setSheetOpen(true)
  }
  const nextSort = () => setSort((s) => (s === 'terbaru' ? 'terbanyak' : s === 'terbanyak' ? 'nama' : 'terbaru'))

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-h2 text-ink">Klien</h1>
          <p className="text-small text-muted-foreground">{clients.length} UMKM pernah atau akan konsultasi denganmu.</p>
        </div>
      </div>

      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Cari klien</span>
          <Search size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama, usaha, kota, atau topik"
            className="min-h-11 w-full rounded-xl border border-input bg-card pr-3 pl-10 text-small text-ink focus:outline-none focus:ring-4 focus:ring-primary-darker/15"
          />
        </label>
        <button type="button" onClick={nextSort} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-small font-medium text-ink hover:bg-muted" aria-label={`Urutkan: ${sortLabel[sort]}. Ketuk untuk ganti`}>
          <ArrowUpDown size={16} aria-hidden /> <span className="hidden sm:inline">{sortLabel[sort]}</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <Users size={28} className="text-muted-foreground" aria-hidden />
          <p className="text-small text-muted-foreground">Tidak ada klien yang cocok dengan “{q}”.</p>
        </div>
      ) : (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-5">
          {/* Desktop: tabel */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
            <table className="w-full text-left text-small">
              <thead className="border-b border-border bg-muted/50 text-caption text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Usaha</th>
                  <th scope="col" className="px-3 py-3 font-medium">Topik terakhir</th>
                  <th scope="col" className="px-3 py-3 text-center font-medium">Sesi</th>
                  <th scope="col" className="px-3 py-3 font-medium">Rating</th>
                  <th scope="col" className="px-4 py-3 font-medium">Terakhir</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ c, s }) => {
                  const on = selected?.id === c.id
                  const lastTopic = [...c.sessions].sort((a, b) => b.date.localeCompare(a.date))[0]?.topic
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelId(c.id)}
                      aria-selected={on}
                      className={`cursor-pointer border-b border-border last:border-0 transition-colors ${on ? 'bg-primary-subtle' : 'hover:bg-muted/50'}`}
                    >
                      <td className={`px-4 py-3 ${on ? 'shadow-[inset_3px_0_0_var(--color-primary-darker)]' : ''}`}>
                        <button type="button" onClick={() => setSelId(c.id)} className="flex items-center gap-3 text-left focus:outline-none">
                          <Avatar name={c.name} size={36} tone={c.name.length} />
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">{c.business}</span>
                            <span className="block text-caption text-muted-foreground">{c.name}</span>
                          </span>
                        </button>
                      </td>
                      <td className="max-w-[220px] truncate px-3 py-3 text-ink/80">{lastTopic}</td>
                      <td className="px-3 py-3 text-center tabular-nums">{s.done}</td>
                      <td className="px-3 py-3">{s.rating ? <Stars value={s.rating} /> : <span className="text-muted-foreground">–</span>}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                        {s.upcoming ? <span className="font-medium text-primary-darker">Terjadwal {fmt(s.upcoming.date).replace(/ \d{4}$/, '')}</span> : fmt(s.last)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* HP: daftar kartu */}
          <ul className="flex flex-col gap-2 lg:hidden">
            {rows.map(({ c, s }) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c.id)} className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left hover:bg-muted/50">
                  <Avatar name={c.name} size={44} tone={c.name.length} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-semibold text-ink">{c.business}</span>
                    <span className="block truncate text-caption text-muted-foreground">
                      {s.done} sesi selesai · {s.upcoming ? `terjadwal ${fmt(s.upcoming.date).replace(/ \d{4}$/, '')}` : `terakhir ${fmt(s.last)}`}
                    </span>
                  </span>
                  {s.rating && <Stars value={s.rating} />}
                </button>
              </li>
            ))}
          </ul>

          {/* Desktop: panel detail di kanan, ikut menempel saat menggulir */}
          {selected && (
            <aside aria-label={`Detail ${selected.business}`} className="sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-border bg-card p-5 lg:block">
              <ClientDetail c={selected} />
            </aside>
          )}
        </div>
      )}

      {/* HP: detail sebagai lembar dari bawah */}
      {selected && sheetOpen && (
        <Modal open onClose={() => setSheetOpen(false)} title="Detail klien" sheet>
            <button type="button" onClick={() => setSheetOpen(false)} className="-mt-2 inline-flex items-center gap-1 self-start text-small font-medium text-muted-foreground">
              <ArrowLeft size={16} aria-hidden /> Daftar klien
            </button>
            <ClientDetail c={selected} />
        </Modal>
      )}
    </div>
  )
}
