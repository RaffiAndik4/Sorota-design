import Modal from '../../components/ui/Modal'
import { useLeaveGuard } from '../../lib/leaveGuard'
import { BookingSteps } from '../../components/ui/BookingSteps'
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Clock, Star, Video } from 'lucide-react'
import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import PageIntro from '../../components/layout/PageIntro'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import { buttonClasses } from '../../components/ui/buttonStyles'
import Field from '../../components/ui/Field'
import Select from '../../components/ui/Select'
import { useReviewStats } from '../../data/reviews'
import { getMentor, mentorDays } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUser } from '../../lib/authStore'
import { fieldStatus, formatPhone, waHint, waOk } from '../../lib/validate'
import { clearDraft, readDraft, saveDraft } from '../../lib/bookingDraft'
import { dayParts, formatRange, formatSlot, formatTime, formatRating } from '../../lib/format'
import { addOrder, takenSlots, updateOrder, useOrder } from '../../lib/ordersStore'

// Jumlah tanggal yang tampil sebagai chip; sisanya lewat kalender
const CHIPS = 4
const formatDay = (iso: string) => new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(iso))
const formatDateLong = (iso: string) => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso))

// Kendala umum UMKM; dipilih, bukan diketik
const topics = [
  'Modal dan pendanaan',
  'Keuangan dan pembukuan',
  'Pemasaran dan promosi',
  'Penjualan online',
  'Menu dan produk',
  'Operasional dan karyawan',
  'Legalitas dan perizinan',
  'Strategi mengembangkan usaha',
]
// Topik di luar daftar: pengguna menulis sendiri
const OTHER = 'Lainnya'
const topicOk = (k: string) => topics.includes(k) || k.trim().length >= 3

type Values = { kebutuhan: string; whatsapp: string; usaha: string }
type Errors = Partial<Record<keyof Values | 'slot', string>>

const sameDay = (a: string, b: string) => new Date(a).toDateString() === new Date(b).toDateString()

function validateData(v: Values): Errors {
  const e: Errors = {}
  if (!topicOk(v.kebutuhan)) e.kebutuhan = 'Pilih atau tulis topik yang ingin dibahas.'
  if (!waOk(v.whatsapp)) e.whatsapp = 'Nomor belum sesuai. Contoh: 0812-3456-7890'
  return e
}

/**
 * Satu tujuan per layar:
 *   /mentor/:id/pesan            → Pilih tanggal & jam
 *   /mentor/:id/pesan/kebutuhan  → Ceritakan kebutuhan
 *   /pesanan/:id/bayar           → Periksa dan bayar (PaymentPage)
 * Dengan ?ubah=<kode pesanan>, layar ini mengubah pesanan yang belum dibayar lalu kembali ke layar bayar.
 */
export default function BookingPage({ step }: { step: 'jadwal' | 'kebutuhan' }) {
  const { id } = useParams()
  const [params] = useSearchParams()
  const mentor = getMentor(id)
  const user = useUser()
  const navigate = useNavigate()
  const stats = useReviewStats()
  const editing = useOrder(params.get('ubah') ?? undefined)
  const editOk = Boolean(editing && editing.owner === user?.email && editing.status === 'belum_dibayar' && editing.mentorId === mentor?.id)
  // Pencet menu navbar di tengah alur: ingatkan dulu (lihat LeaveGuard)
  useLeaveGuard(editOk && editing ? { kind: 'unpaid', orderId: editing.id, payTo: `/pesanan/${editing.id}/bayar` } : mentor ? { kind: 'draft', mentorId: mentor.id } : null)
  usePageTitle(step === 'jadwal' ? 'Pilih jadwal' : 'Ceritakan kebutuhan')

  const draft = mentor ? readDraft(mentor.id) : {}
  const start = editOk && editing ? { slot: editing.slot, kebutuhan: editing.need, whatsapp: editing.whatsapp, usaha: editing.business } : draft

  const days = useMemo(() => {
    if (!mentor) return []
    // Jam pesanan yang sedang diubah tetap bisa dipilih lagi
    const taken = takenSlots(mentor.id).filter((s) => s !== (editOk ? editing?.slot : undefined))
    return mentorDays(mentor).map((d) => ({ ...d, slots: d.times.map((t) => ({ iso: t, free: !taken.includes(t) })) }))
  }, [mentor, editOk, editing?.slot])

  const [slot, setSlot] = useState(start.slot ?? '')
  const [day, setDay] = useState(() => {
    if (start.slot) return days.find((d) => sameDay(d.day, start.slot!))?.day ?? days[0]?.day ?? ''
    return days.find((d) => d.slots.some((s) => s.free))?.day ?? days[0]?.day ?? ''
  })
  const [values, setValues] = useState<Values>({
    kebutuhan: start.kebutuhan ?? '',
    whatsapp: formatPhone(start.whatsapp ?? user?.whatsapp ?? ''),
    usaha: start.usaha ?? user?.business ?? '',
  })
  const [other, setOther] = useState(() => Boolean(start.kebutuhan && !topics.includes(start.kebutuhan)))
  const [errors, setErrors] = useState<Errors>({})
  const formRef = useRef<HTMLFormElement>(null)
  const [calOpen, setCalOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date(day || Date.now())
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  if (!mentor || !user) {
    return (
      <PageIntro title="Mentor tidak ditemukan" intro="Pilih mentor dulu sebelum memesan sesi.">
        <Link to="/mentor" className={`${buttonClasses('primary', 'md')} mt-6`}>
          Lihat semua mentor
        </Link>
      </PageIntro>
    )
  }

  const base = `/mentor/${mentor.id}/pesan`
  const payTo = editOk && editing ? `/pesanan/${editing.id}/bayar` : ''
  // Layar kebutuhan butuh jadwal; bila dibuka langsung tanpa jadwal, kembali ke layar jadwal
  if (step === 'kebutuhan' && !slot) return <Navigate to={base} replace />

  const stat = stats(mentor.id)
  const current = days.find((d) => d.day === day)
  // Tombol utama abu-abu sampai isian layar ini lengkap
  const ready = step === 'jadwal' ? Boolean(slot) : Object.keys(validateData(values)).length === 0

  const later = Boolean(day) && !days.slice(0, CHIPS).some((d) => d.day === day)

  const groups = [
    { label: 'Pagi', until: 12 },
    { label: 'Siang', until: 15 },
    { label: 'Sore', until: 18 },
    { label: 'Malam', until: 24 },
  ]
    .map((p, i, all) => ({ label: p.label, slots: (current?.slots ?? []).filter(({ iso }) => new Date(iso).getHours() < p.until && new Date(iso).getHours() >= (all[i - 1]?.until ?? 0)) }))
    .filter((g) => g.slots.length)

  // Ganti tanggal: jam yang sudah dipilih direset supaya dipilih ulang
  const chooseDay = (d: string) => {
    if (d === day) return
    setDay(d)
    setSlot('')
    if (!editOk) saveDraft(mentor.id, { slot: '' })
    setCalOpen(false)
  }

  const focusError = () => requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-error="true"]')?.focus())

  const pickSlot = (iso: string) => {
    setSlot(iso)
    if (!editOk) saveDraft(mentor.id, { slot: iso })
    setErrors({})
  }

  const change = (key: keyof Values) => (e: { target: { value: string } }) => {
    const next = { ...values, [key]: e.target.value }
    setValues(next)
    if (!editOk) saveDraft(mentor.id, { [key]: e.target.value })
    // Setelah sempat salah, pesan error ikut diperbarui sambil mengetik
    if (errors[key]) setErrors((p) => ({ ...p, [key]: validateData(next)[key] }))
  }

  // Cek saat kolom ditinggalkan: kosong atau salah ketik langsung ditandai merah
  // Nomor WA: centang bila sesuai, silang bila sudah diketik tapi belum sesuai, kosong tanpa tanda. Tidak ada warna merah.
  const waStatus = fieldStatus(values.whatsapp, waOk(values.whatsapp))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    // Tutup keyboard HP sebelum pindah halaman (iOS kadang membiarkannya terbuka)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if (step === 'jadwal') {
      if (!slot) {
        setErrors({ slot: 'Pilih tanggal lalu jam sesi dulu.' })
        return focusError()
      }
      if (editOk && editing) {
        updateOrder(editing.id, { slot })
        return navigate(payTo, { replace: true })
      }
      return navigate(`${base}/kebutuhan`)
    }
    const err = validateData(values)
    if (Object.keys(err).length) {
      setErrors(err)
      return focusError()
    }
    const data = { need: values.kebutuhan.trim(), business: values.usaha.trim(), whatsapp: values.whatsapp.trim() }
    if (editOk && editing) {
      updateOrder(editing.id, data)
      return navigate(payTo, { replace: true })
    }
    const order = addOrder({ owner: user.email, mentorId: mentor.id, name: user.name, email: user.email, slot, price: mentor.price, ...data })
    clearDraft(mentor.id)
    navigate(`/pesanan/${order.id}/bayar`, { replace: true })
  }

  const back = step === 'jadwal' ? `/mentor/${mentor.id}` : editOk && editing ? `${base}?ubah=${editing.id}` : base
  // Keluar dari jadwal saat pesanan belum dibayar: ingatkan dulu
  const leaveWarn = step === 'jadwal' && editOk && Boolean(editing)
  const title = step === 'jadwal' ? 'Jadwalkan sesi' : 'Ceritakan kebutuhanmu'
  const cta = editOk ? 'Simpan' : 'Lanjut'

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="min-h-dvh bg-muted/40 pt-24 sm:pt-28 pb-28 lg:pb-10">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
      <div className="min-w-0">
        {/* Kepala: kembali + judul + tahap */}
        <div className="flex items-center gap-3">
          {leaveWarn ? (
            <button type="button" onClick={() => setLeaving(true)} aria-label="Kembali ke profil mentor" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink shadow-xs transition-colors hover:bg-muted">
              <ArrowLeft size={16} aria-hidden />
            </button>
          ) : (
            <Link
              to={back}
              aria-label={step === 'jadwal' ? 'Kembali ke profil mentor' : 'Kembali ke pilih jadwal'}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink shadow-xs transition-colors hover:bg-muted"
            >
              <ArrowLeft size={16} aria-hidden />
            </Link>
          )}
          <h1 className="text-body font-semibold text-ink sm:text-h3">{title}</h1>
        </div>
        <BookingSteps current={step === 'jadwal' ? 0 : 1} links={[step === 'kebutuhan' ? back : undefined]} />

        {/* Kartu mentor ringkas (desktop: pindah ke panel kanan) */}
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-border bg-card p-3 lg:hidden">
          <Avatar name={mentor.name} size={44} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
          <div className="min-w-0 flex-1">
            <p className="text-small font-semibold text-ink">{mentor.name}</p>
            <ul className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-caption text-muted-foreground">
              {stat.rating !== undefined && (
                <li className="flex items-center gap-1">
                  <Star size={13} className="fill-amber-400 text-amber-500" aria-hidden />
                  {formatRating(stat.rating)}
                </li>
              )}
              <li className="flex items-center gap-1">
                <Clock size={13} aria-hidden /> {mentor.durationMin} menit
              </li>
              <li className="flex items-center gap-1">
                <Video size={13} aria-hidden /> Google Meet
              </li>
            </ul>
          </div>
        </div>

        {step === 'jadwal' ? (
          <section aria-labelledby="judul-jadwal" className="mt-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 id="judul-jadwal" className="sr-only">
              Pilih tanggal dan jam
            </h2>

            <div role="radiogroup" aria-label="Tanggal" className="grid grid-cols-5 gap-2">
              {days.slice(0, CHIPS).map((d, i) => {
                const { wd, d: num, m } = dayParts(d.day)
                const name = i === 0 ? 'Hari ini' : i === 1 ? 'Besok' : wd
                const free = d.slots.filter((s) => s.free).length
                const on = d.day === day
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={`${name}, ${num} ${m}${free ? '' : ', penuh'}`}
                    disabled={free === 0}
                    onClick={() => chooseDay(d.day)}
                    className={`flex min-w-0 flex-col items-center rounded-xl border py-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${
                      on ? 'border-primary-darker bg-primary-subtle text-primary-darker' : 'border-border bg-card text-ink hover:bg-muted'
                    }`}
                  >
                    <span className="truncate text-caption">{name}</span>
                    <span className="text-body leading-tight font-semibold">{num}</span>
                  </button>
                )
              })}
              <button
                type="button"
                aria-expanded={calOpen}
                aria-label={later ? `Kalender, terpilih ${formatDateLong(day)}` : 'Pilih tanggal lain dari kalender'}
                aria-controls="kalender"
                onClick={() => setCalOpen((o) => !o)}
                className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border py-2 text-caption font-medium transition-colors duration-200 ${
                  calOpen || later ? 'border-primary-darker bg-primary-subtle text-primary-darker' : 'border-border bg-card text-ink hover:bg-muted'
                }`}
              >
                <CalendarDays size={20} aria-hidden />
                {/* Tanggal di luar 4 hari pertama tampil di tombol kalender */}
                {later ? `${dayParts(day).d} ${dayParts(day).m}` : 'Lainnya'}
              </button>
            </div>

            {calOpen && <Calendar id="kalender" month={calMonth} setMonth={setCalMonth} days={days} selected={day} onPick={chooseDay} />}

            <div className="mt-4 flex flex-col gap-4">
              {groups.map((g) => (
                <div key={g.label}>
                  <h3 className="text-caption font-semibold text-muted-foreground">{g.label}</h3>
                  <div role="radiogroup" aria-label={`Jam ${g.label.toLowerCase()}`} className="mt-2 grid grid-cols-4 gap-2">
                    {g.slots.map(({ iso, free }) => {
                      const on = slot === iso
                      return (
                        <button
                          key={iso}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={free ? formatSlot(iso) : `${formatSlot(iso)}, sudah dipesan`}
                          disabled={!free}
                          onClick={() => pickSlot(iso)}
                          className={`min-h-11 rounded-xl border text-small tabular-nums transition-colors duration-200 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:line-through ${
                            on ? 'border-primary-darker bg-primary-subtle font-semibold text-primary-darker' : 'border-border bg-card font-medium text-ink hover:bg-muted'
                          }`}
                        >
                          {formatTime(iso)}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              {!groups.length && <p className="text-small text-muted-foreground">Jadwal hari ini sudah penuh. Pilih tanggal lain.</p>}
            </div>
            {errors.slot && (
              <p role="alert" className="mt-3 text-caption text-ink">
                {errors.slot}
              </p>
            )}
          </section>
        ) : (
          <section aria-label="Kebutuhan mentoring" className="mt-3 flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-col gap-1.5">
              <span aria-hidden className="text-small font-medium text-ink">
                Apa yang ingin kamu bahas?
              </span>
              <Select
                label="Apa yang ingin kamu bahas?"
                value={other ? OTHER : values.kebutuhan}
                placeholder="Pilih topik"
                options={[...topics, OTHER].map((t) => ({ value: t, label: t }))}
                onChange={(v) => {
                  setOther(v === OTHER)
                  change('kebutuhan')({ target: { value: v === OTHER ? '' : v } })
                }}
                pill={false}
                valid={topics.includes(values.kebutuhan) || (other && topicOk(values.kebutuhan))}
              />
            </div>
            {other && (
              <Field
                label="Tulis topikmu"
                placeholder="Contoh: Cara menentukan harga jual"
                value={values.kebutuhan}
                onChange={change('kebutuhan')}
                maxLength={80}
                autoFocus
                status={topicOk(values.kebutuhan) ? 'ok' : undefined}
              />
            )}
            <Field
              label="Nama usaha"
              placeholder="Contoh: Warung Kopi Senja"
              autoComplete="organization"
              value={values.usaha}
              onChange={change('usaha')}
              optional
              status={fieldStatus(values.usaha, true)}
            />
            <Field
              label="Nomor WhatsApp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0812-3456-7890"
              labelNote="untuk kirim link Google Meet"
              badText={waHint(values.whatsapp)}
              value={values.whatsapp}
              onChange={(e) => change('whatsapp')({ target: { value: formatPhone(e.target.value) } })}
              status={waStatus}
            />
          </section>
        )}
      </div>

      {/* Bilah bawah: jadwal terpilih + tombol utama, selalu terlihat */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur lg:sticky lg:top-24 lg:mt-15 lg:bottom-auto lg:z-auto lg:rounded-2xl lg:border lg:bg-card lg:shadow-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:flex-col lg:items-stretch lg:p-5">
          {/* Desktop: ringkasan pesanan lengkap */}
          <div className="hidden lg:block">
            <div className="flex items-center gap-3">
              <Avatar name={mentor.name} size={48} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
              <div className="min-w-0">
                <p className="truncate text-body font-semibold text-ink">{mentor.name}</p>
                {stat.rating !== undefined && (
                  <p className="flex items-center gap-1 text-caption text-muted-foreground">
                    <Star size={13} className="fill-amber-400 text-amber-500" aria-hidden />
                    {formatRating(stat.rating)} ({stat.count})
                  </p>
                )}
              </div>
            </div>
            <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-small">
              {(
                [
                  ['Tanggal', slot ? formatDay(slot) : '–'],
                  ['Jam', slot ? `${formatRange(slot, mentor.durationMin)} WIB` : '–'],
                  ['Durasi', `${mentor.durationMin} menit`],
                  ['Format', 'Google Meet'],
                  ...(step === 'kebutuhan' ? [['Topik', values.kebutuhan || '–']] : []),
                ] as [string, string][]
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className={`text-right ${v === '–' ? 'text-muted-foreground' : 'font-medium text-ink'}`}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="min-w-0 lg:hidden">
            {/* Harga baru tampil di layar bayar; di sini cukup jadwal dan durasi */}
            <p className="truncate text-small font-semibold text-ink">{slot ? `${formatDay(slot)}, ${formatRange(slot, mentor.durationMin)}` : 'Pilih tanggal dan jam'}</p>
            <p className="text-caption text-muted-foreground">Sesi {mentor.durationMin} menit · Google Meet</p>
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={!ready}
            onMouseDown={(e) => e.preventDefault()}
            className="min-w-36 shrink-0 lg:w-full disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none"
          >
            {cta}
          </Button>
        </div>
      </div>
      </div>
      <Modal open={leaving} onClose={() => setLeaving(false)} title="Pesananmu belum dibayar">
        <p className="text-small text-muted-foreground">Jadwalmu belum terkunci. Bayar sekarang supaya tidak diambil orang lain.</p>
        <div className="flex flex-col gap-2">
          <Button type="button" size="lg" onClick={() => navigate(payTo, { replace: true })}>
            Selesaikan pembayaran
          </Button>
          <Button
            type="button"
            size="lg"
            variant="secondary"
            className="border-transparent! bg-red-600! text-white! hover:bg-red-700!"
            onClick={() => {
              if (editing) updateOrder(editing.id, { status: 'dibatalkan', cancelReason: 'pengguna' })
              navigate('/mentor', { replace: true })
            }}
          >
            Batalkan & ganti mentor
          </Button>
        </div>
      </Modal>
    </form>
  )
}

type Day = { day: string; slots: { iso: string; free: boolean }[] }

/** Kalender bulanan: hanya tanggal yang punya jam kosong yang bisa dipilih. */
function Calendar({ id, month, setMonth, days, selected, onPick }: { id: string; month: Date; setMonth: (d: Date) => void; days: Day[]; selected: string; onPick: (d: string) => void }) {
  const y = month.getFullYear()
  const m = month.getMonth()
  const lead = (new Date(y, m, 1).getDay() + 6) % 7 // Senin di kolom pertama
  const total = new Date(y, m + 1, 0).getDate()
  const find = (n: number) => days.find((d) => new Date(d.day).toDateString() === new Date(y, m, n).toDateString())
  const months = days.map((d) => new Date(d.day).getFullYear() * 12 + new Date(d.day).getMonth())
  const cur = y * 12 + m
  const title = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(month)

  return (
    <div id={id} className="mt-3 rounded-xl border border-border p-3">
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Bulan sebelumnya" disabled={cur <= Math.min(...months)} onClick={() => setMonth(new Date(y, m - 1, 1))} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted disabled:opacity-30">
          <ChevronLeft size={18} aria-hidden />
        </button>
        <p className="text-small font-semibold text-ink capitalize" aria-live="polite">
          {title}
        </p>
        <button type="button" aria-label="Bulan berikutnya" disabled={cur >= Math.max(...months)} onClick={() => setMonth(new Date(y, m + 1, 1))} className="inline-flex size-11 items-center justify-center rounded-full hover:bg-muted disabled:opacity-30">
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center">
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((w) => (
          <span key={w} className="text-caption text-muted-foreground">
            {w}
          </span>
        ))}
        {Array.from({ length: lead }, (_, i) => (
          <span key={`k${i}`} />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const d = find(i + 1)
          const ok = Boolean(d && d.slots.some((s) => s.free))
          const on = Boolean(d && d.day === selected)
          return (
            <button
              key={i}
              type="button"
              disabled={!ok}
              aria-pressed={on}
              onClick={() => d && onPick(d.day)}
              className={`mx-auto flex size-10 items-center justify-center rounded-full text-small tabular-nums transition-colors ${
                on ? 'bg-primary-darker font-semibold text-white' : ok ? 'font-semibold text-primary-darker hover:bg-primary-subtle' : 'text-muted-foreground/60'
              }`}
            >
              {i + 1}
            </button>
          )
        })}
      </div>
    </div>
  )
}
