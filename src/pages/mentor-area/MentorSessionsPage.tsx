import { Briefcase, CalendarClock, Check, Copy, Hourglass, Inbox, MessageCircle, NotebookPen, Star, Target, Video, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatRange, rupiah } from '../../lib/format'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'
import { acceptOrder, declineOrder, respondBy, updateOrder, useAllOrders, type Order } from '../../lib/ordersStore'

type Tab = 'permintaan' | 'terdekat' | 'riwayat' | 'dibatalkan'
const tabs: { id: Tab; label: string }[] = [
  { id: 'permintaan', label: 'Permintaan' },
  { id: 'terdekat', label: 'Terdekat' },
  { id: 'riwayat', label: 'Riwayat' },
  { id: 'dibatalkan', label: 'Dibatalkan' },
]
const empty: Record<Tab, string> = {
  permintaan: 'Tidak ada permintaan baru. Semua sudah kamu jawab.',
  terdekat: 'Belum ada sesi terjadwal. Buka lebih banyak jam supaya klien bisa memesan.',
  riwayat: 'Belum ada sesi yang selesai.',
  dibatalkan: 'Tidak ada sesi yang dibatalkan.',
}

const dayFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
const longFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
const byFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
const JOIN_EARLY_MS = 10 * 60_000
const declineReasons = ['Jadwal bentrok', 'Topik di luar keahlianku', 'Sedang berhalangan']

function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])
  return now
}

function relative(ms: number) {
  const m = Math.max(1, Math.round(ms / 60_000))
  if (m < 60) return `${m} menit`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h} jam`
  return `${Math.round(h / 24)} hari`
}

/** Status yang dibaca manusia, dihitung dari waktu (visibility of system status). */
function badge(o: Order, now: number, dur: number): { text: string; tone: string } {
  const start = new Date(o.slot).getTime()
  if (o.status === 'menunggu') {
    const left = respondBy(o).getTime() - now
    return { text: `Jawab dalam ${relative(left)}`, tone: left < 12 * 3600_000 ? 'bg-red-50 text-red-700' : 'bg-amber-100 text-amber-800' }
  }
  if (o.status === 'dikonfirmasi') {
    if (now >= start && now < start + dur * 60_000) return { text: 'Sedang berlangsung', tone: 'bg-primary-darker text-white' }
    return { text: `Mulai ${relative(start - now)} lagi`, tone: start - now <= 2 * 3600_000 ? 'bg-amber-100 text-amber-800' : 'bg-primary-subtle text-primary-darker' }
  }
  if (o.status === 'selesai') return o.review ? { text: `★ ${o.review.rating}/5`, tone: 'bg-amber-50 text-amber-800' } : { text: 'Selesai', tone: 'bg-muted text-muted-foreground' }
  return {
    text: o.cancelReason === 'mentor' ? 'Kamu tolak' : o.cancelReason === 'mentor_telat' ? 'Tidak dijawab' : o.cancelReason === 'pengguna' ? 'Dibatalkan klien' : 'Tidak dibayar',
    tone: 'bg-red-50 text-red-700',
  }
}

const waLink = (o: Order) => `https://wa.me/${o.whatsapp.replace(/\D/g, '').replace(/^0/, '62')}`

function Brief({ o }: { o: Order }) {
  return (
    <dl className="flex flex-col gap-3 text-small">
      <div className="flex items-start gap-2.5">
        <Target size={16} className="mt-0.5 shrink-0 text-primary-darker" aria-hidden />
        <div>
          <dt className="text-caption text-muted-foreground">Ingin dibahas</dt>
          <dd className="font-medium text-ink">{o.need}</dd>
        </div>
      </div>
      <div className="flex items-start gap-2.5">
        <Briefcase size={16} className="mt-0.5 shrink-0 text-primary-darker" aria-hidden />
        <div>
          <dt className="text-caption text-muted-foreground">Usaha</dt>
          <dd className="font-medium text-ink">{o.business || '–'}</dd>
        </div>
      </div>
    </dl>
  )
}

/** Panel detail: info yang dibutuhkan untuk memutuskan + aksi sesuai status. */
function SessionDetail({ o, now, dur, onDecline, onNote }: { o: Order; now: number; dur: number; onDecline: () => void; onNote: () => void }) {
  const [copied, setCopied] = useState(false)
  const b = badge(o, now, dur)
  const start = new Date(o.slot).getTime()
  const canJoin = o.status === 'dikonfirmasi' && now >= start - JOIN_EARLY_MS && now < start + dur * 60_000
  const link = o.meetLink ? `https://${o.meetLink}` : ''
  const ghost = 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-small font-medium text-ink hover:bg-muted'

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Avatar name={o.name} size={48} tone={o.name.length} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-body font-semibold text-ink">{o.name}</p>
          <p className="truncate text-small text-muted-foreground">{o.business}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-caption font-semibold ${b.tone}`}>{b.text}</span>
      </div>

      <div className="rounded-xl bg-muted/60 p-3">
        <p className="text-h3 text-ink tabular-nums">{formatRange(o.slot, dur)} WIB</p>
        <p className="text-small text-muted-foreground">{longFmt.format(new Date(o.slot))} · Google Meet · {rupiah(o.price)}</p>
      </div>

      <Brief o={o} />

      {o.status === 'menunggu' && (
        <>
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-caption text-amber-900">
            <Hourglass size={16} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              Klien sudah membayar. Jawab sebelum <b>{byFmt.format(respondBy(o))} WIB</b>, kalau tidak sesi batal otomatis dan dana kembali ke klien.
            </span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" size="lg" variant="secondary" className="border-red-200! text-red-700! hover:bg-red-50!" icon={<X size={18} aria-hidden />} onClick={onDecline}>
              Tolak
            </Button>
            <Button type="button" size="lg" icon={<Check size={18} aria-hidden />} onClick={() => acceptOrder(o.id)}>
              Terima
            </Button>
          </div>
        </>
      )}

      {o.status === 'dikonfirmasi' && (
        <div className="flex flex-col gap-2">
          {canJoin ? (
            <a href={link} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-darker px-5 font-semibold text-white hover:bg-primary-dark">
              <Video size={18} aria-hidden /> Gabung Meet
            </a>
          ) : (
            <span className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-muted font-semibold text-muted-foreground">
              <Video size={18} aria-hidden /> Gabung Meet
            </span>
          )}
          {!canJoin && <p className="text-center text-caption text-muted-foreground">Aktif 10 menit sebelum sesi dimulai.</p>}
          <button type="button" onClick={onDecline} className="self-center text-caption font-medium text-red-700 underline underline-offset-4 hover:text-red-800">
            Berhalangan? Batalkan sesi
          </button>
        </div>
      )}

      {o.status === 'selesai' && (
        <div className="flex flex-col gap-2 border-t border-border pt-4">
          {o.review && (
            <p className="text-small text-ink">
              <span className="inline-flex items-center gap-1 font-semibold">
                <Star size={14} className="fill-amber-400 text-amber-500" aria-hidden /> {o.review.rating}/5
              </span>{' '}
              {o.review.text && <span className="text-ink/80 italic">“{o.review.text}”</span>}
            </p>
          )}
          {o.mentorNote ? (
            <div className="rounded-xl bg-primary-subtle/60 p-3 text-small">
              <p className="mb-1 flex items-center justify-between font-semibold text-ink">
                Catatanmu
                <button type="button" onClick={onNote} className="rounded-lg px-2 py-1 text-small font-semibold text-primary-darker hover:bg-primary-subtle">
                  Ubah
                </button>
              </p>
              <p className="whitespace-pre-line text-ink/80">{o.mentorNote}</p>
            </div>
          ) : (
            <Button type="button" icon={<NotebookPen size={16} aria-hidden />} onClick={onNote}>
              Tulis catatan untuk klien
            </Button>
          )}
        </div>
      )}

      {o.status === 'dibatalkan' && (
        <p className="rounded-xl bg-muted/60 p-3 text-small text-muted-foreground">
          {o.cancelReason === 'mentor'
            ? `Kamu menolak sesi ini${o.declineReason ? ` (${o.declineReason.toLowerCase()})` : ''}. Dana klien dikembalikan penuh.`
            : o.cancelReason === 'mentor_telat'
              ? 'Tidak dijawab sampai batas waktu. Dana klien dikembalikan penuh.'
              : o.cancelReason === 'pengguna'
                ? 'Klien membatalkan sesi ini. Jadwalnya kembali terbuka.'
                : 'Klien tidak menyelesaikan pembayaran.'}
        </p>
      )}

      {/* Aksi sekunder: kontak klien */}
      {o.status !== 'dibatalkan' && (
        <div className="flex flex-wrap gap-2">
          {link && o.status === 'dikonfirmasi' && (
            <button
              type="button"
              className={ghost}
              onClick={() => {
                navigator.clipboard?.writeText(link)
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }}
            >
              {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />} {copied ? 'Tersalin' : 'Salin link Meet'}
            </button>
          )}
          <a href={waLink(o)} target="_blank" rel="noreferrer" className={ghost}>
            <MessageCircle size={16} aria-hidden /> WhatsApp klien
          </a>
        </div>
      )}
    </div>
  )
}

function DeclineDialog({ o, onClose }: { o: Order; onClose: () => void }) {
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const final = reason === 'Lainnya' ? other.trim() : reason
  return (
    <Modal open onClose={onClose} title={o.status === "dikonfirmasi" ? "Batalkan sesi ini?" : "Tolak sesi ini?"} sheet>
      <p className="text-small text-muted-foreground">
        Sesi {o.business || o.name} dibatalkan dan dana klien dikembalikan penuh. Alasanmu ditampilkan ke klien.
      </p>
      <div role="radiogroup" aria-label="Alasan menolak" className="flex flex-col gap-2">
        {[...declineReasons, 'Lainnya'].map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={reason === r}
            onClick={() => setReason(r)}
            className={`flex min-h-11 items-center justify-between rounded-xl border px-3 text-left text-small font-medium text-ink ${reason === r ? 'border-primary-darker bg-primary-subtle' : 'border-border hover:bg-muted'}`}
          >
            {r}
            <span aria-hidden className={`size-4 rounded-full border-2 ${reason === r ? 'border-[5px] border-primary-darker' : 'border-input'}`} />
          </button>
        ))}
      </div>
      {reason === 'Lainnya' && (
        <input
          value={other}
          onChange={(e) => setOther(e.target.value)}
          maxLength={80}
          autoFocus
          placeholder="Tulis alasan singkat"
          className="min-h-11 rounded-xl border border-input bg-muted/60 px-3 text-small text-ink focus:bg-card focus:outline-none focus:ring-4 focus:ring-primary-darker/15"
        />
      )}
      <div className="flex flex-col gap-2">
        <Button type="button" size="lg" variant="secondary" onClick={onClose}>
          Tidak jadi
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={final.length < 3}
          className="border-transparent! bg-red-600! text-white! hover:bg-red-700! disabled:bg-muted! disabled:text-muted-foreground!"
          onClick={() => {
            declineOrder(o.id, final)
            onClose()
          }}
        >
          Ya, tolak sesi
        </Button>
      </div>
    </Modal>
  )
}

function NoteDialog({ o, onClose }: { o: Order; onClose: () => void }) {
  const [text, setText] = useState(o.mentorNote ?? '')
  return (
    <Modal open onClose={onClose} title="Catatan untuk klien" sheet>
      <p className="text-small text-muted-foreground">Ringkasan dan langkah berikutnya untuk {o.business || o.name}. Muncul di detail pesanan klien.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        maxLength={600}
        autoFocus
        placeholder={'Contoh:\n1. Pisahkan rekening usaha dan pribadi minggu ini.\n2. Catat pemasukan harian di buku kas.'}
        className="w-full rounded-xl border border-input bg-muted/60 p-3 text-small text-ink focus:bg-card focus:outline-none focus:ring-4 focus:ring-primary-darker/15"
      />
      <p className="-mt-2 text-right text-caption text-muted-foreground tabular-nums">{text.length}/600</p>
      <Button
        type="button"
        size="lg"
        disabled={!text.trim()}
        onClick={() => {
          updateOrder(o.id, { mentorNote: text.trim() })
          onClose()
        }}
      >
        Kirim catatan
      </Button>
    </Modal>
  )
}

/** Sesi mentor: tabel + panel detail (master–detail). Tab mengikuti urutan kerja: jawab permintaan → siapkan sesi → tindak lanjut. */
export default function MentorSessionsPage() {
  usePageTitle('Sesi')
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const dur = mentor.durationMin
  const orders = useAllOrders().filter((o) => o.mentorId === mentor.id && o.status !== 'belum_dibayar')
  const now = useNow()

  const byTab: Record<Tab, Order[]> = {
    permintaan: orders.filter((o) => o.status === 'menunggu').sort((a, b) => respondBy(a).getTime() - respondBy(b).getTime()),
    terdekat: orders.filter((o) => o.status === 'dikonfirmasi').sort((a, b) => a.slot.localeCompare(b.slot)),
    riwayat: orders.filter((o) => o.status === 'selesai').sort((a, b) => b.slot.localeCompare(a.slot)),
    dibatalkan: orders.filter((o) => o.status === 'dibatalkan').sort((a, b) => b.slot.localeCompare(a.slot)),
  }
  const [tab, setTab] = useState<Tab>(() => (byTab.permintaan.length ? 'permintaan' : 'terdekat'))
  const [selId, setSelId] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const [declining, setDeclining] = useState<Order | null>(null)
  const [noting, setNoting] = useState<Order | null>(null)

  const list = byTab[tab]
  // Sesi yang dibuka di lembar HP pindah tab (diterima/ditolak): tutup lembarnya
  const stillHere = !selId || list.some((o) => o.id === selId)
  const selected = list.find((o) => o.id === selId) ?? list[0]
  const needNote = byTab.riwayat.filter((o) => !o.mentorNote).length
  const pick = (o: Order) => {
    setSelId(o.id)
    setSheet(true)
  }
  const detail = (o: Order) => (
    <SessionDetail
      o={o}
      now={now}
      dur={dur}
      onDecline={() => {
        setSheet(false)
        setDeclining(o)
      }}
      onNote={() => {
        setSheet(false)
        setNoting(o)
      }}
    />
  )

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5">
      <h1 className="text-h2 text-ink">Sesi</h1>

      {byTab.permintaan.length > 0 && tab !== 'permintaan' && (
        <button type="button" onClick={() => setTab('permintaan')} className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-left hover:bg-amber-100">
          <Inbox size={18} className="shrink-0 text-amber-700" aria-hidden />
          <span className="flex-1 text-small text-amber-900">
            <b>{byTab.permintaan.length} permintaan</b> menunggu jawabanmu.
          </span>
          <span className="text-small font-semibold text-amber-900">Lihat</span>
        </button>
      )}

      <div role="tablist" aria-label="Status sesi" className="grid grid-cols-4 gap-1 rounded-xl bg-card p-1 ring-1 ring-border">
        {tabs.map((t) => {
          const n = byTab[t.id].length
          const alert = (t.id === 'permintaan' && n > 0) || (t.id === 'riwayat' && needNote > 0)
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => {
                setTab(t.id)
                setSelId(null)
              }}
              className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-caption font-medium transition-colors sm:flex-row sm:gap-1.5 sm:text-small ${tab === t.id ? 'bg-primary-subtle text-primary-darker' : 'text-muted-foreground hover:text-ink'}`}
            >
              {t.label}
              <span className={`rounded-full px-1.5 text-caption tabular-nums ${t.id === 'permintaan' && n > 0 ? 'bg-amber-500 text-white' : 'bg-muted'}`}>{n}</span>
              {alert && t.id === 'riwayat' && <span aria-label={`${needNote} sesi belum diberi catatan`} className="absolute top-1.5 right-1.5 size-2 rounded-full bg-amber-500" />}
            </button>
          )
        })}
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <CalendarClock size={28} className="text-muted-foreground" aria-hidden />
          <p className="text-small text-muted-foreground">{empty[tab]}</p>
          {tab === 'terdekat' && (
            <Link to="/mentor-area/ketersediaan" className="inline-flex min-h-11 items-center rounded-xl bg-primary-darker px-4 text-small font-semibold text-white hover:bg-primary-dark">
              Atur ketersediaan
            </Link>
          )}
        </div>
      ) : (
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-5">
          {/* Desktop: tabel */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
            <table className="w-full text-left text-small">
              <thead className="border-b border-border bg-muted/50 text-caption text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Klien</th>
                  <th scope="col" className="px-3 py-3 font-medium">Jadwal</th>
                  <th scope="col" className="px-3 py-3 font-medium">Topik</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {list.map((o) => {
                  const on = selected?.id === o.id
                  const b = badge(o, now, dur)
                  return (
                    <tr key={o.id} onClick={() => setSelId(o.id)} aria-selected={on} className={`cursor-pointer border-b border-border transition-colors last:border-0 ${on ? 'bg-primary-subtle' : 'hover:bg-muted/50'}`}>
                      <td className={`px-4 py-3 ${on ? 'shadow-[inset_3px_0_0_var(--color-primary-darker)]' : ''}`}>
                        <button type="button" onClick={() => setSelId(o.id)} className="flex items-center gap-3 text-left focus:outline-none">
                          <Avatar name={o.name} size={36} tone={o.name.length} />
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">{o.business || o.name}</span>
                            <span className="block text-caption text-muted-foreground">{o.name}</span>
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="block font-medium text-ink">{dayFmt.format(new Date(o.slot))}</span>
                        <span className="block text-caption text-muted-foreground tabular-nums">{formatRange(o.slot, dur)}</span>
                      </td>
                      <td className="max-w-[240px] truncate px-3 py-3 text-ink/80">{o.need}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-caption font-semibold whitespace-nowrap ${b.tone}`}>{b.text}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* HP: daftar kartu */}
          <ul className="flex flex-col gap-2 lg:hidden">
            {list.map((o) => {
              const b = badge(o, now, dur)
              return (
                <li key={o.id}>
                  <button type="button" onClick={() => pick(o)} className="flex w-full flex-col gap-2 rounded-2xl border border-border bg-card p-3 text-left hover:bg-muted/50">
                    <span className="flex items-center gap-3">
                      <Avatar name={o.name} size={40} tone={o.name.length} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-small font-semibold text-ink">{o.business || o.name}</span>
                        <span className="block text-caption text-muted-foreground tabular-nums">
                          {dayFmt.format(new Date(o.slot))} · {formatRange(o.slot, dur)}
                        </span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold ${b.tone}`}>{b.text}</span>
                    </span>
                    <span className="line-clamp-1 text-caption text-ink/80">{o.need}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          {selected && (
            <aside aria-label="Detail sesi" className="sticky top-20 hidden rounded-2xl border border-border bg-card p-5 lg:block">
              {detail(selected)}
            </aside>
          )}
        </div>
      )}

      {selected && sheet && stillHere && (
        <Modal open onClose={() => setSheet(false)} title="Detail sesi" sheet>
          {detail(selected)}
        </Modal>
      )}
      {declining && <DeclineDialog o={declining} onClose={() => setDeclining(null)} />}
      {noting && <NoteDialog o={noting} onClose={() => setNoting(null)} />}
    </div>
  )
}
