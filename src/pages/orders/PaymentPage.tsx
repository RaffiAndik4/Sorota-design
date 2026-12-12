import { BookingSteps } from '../../components/ui/BookingSteps'
import { ArrowLeft, Building2, ChevronDown, QrCode, ShieldCheck, Smartphone, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { useReviewStats } from '../../data/reviews'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUser } from '../../lib/authStore'
import { SERVICE_FEE, orderTotal } from '../../lib/fees'
import { formatSlot, rupiah, formatRating } from '../../lib/format'
import { createBill, useOrder } from '../../lib/ordersStore'
import { sessionRules } from '../../lib/sessionRules'
import { groupOf, methodLabel, payGroups, type PayGroup } from '../../lib/payMethods'
import PayLogo from '../../components/orders/PayLogo'
import { useLeaveGuard } from '../../lib/leaveGuard'

const groupIcon = { qris: QrCode, va: Building2, ewallet: Smartphone }

/** Periksa dan bayar: ringkasan pesanan, metode, lalu tombol bayar yang menempel di bawah. */
export default function PaymentPage() {
  const { id } = useParams()
  const order = useOrder(id)
  const user = useUser()
  const mentor = getMentor(order?.mentorId)
  const stats = useReviewStats()
  const navigate = useNavigate()
  const [method, setMethod] = useState(order?.payMethod || 'QRIS')
  const [open, setOpen] = useState<PayGroup>(groupOf(order?.payMethod))
  // Aturan sesi (termasuk batal & refund) dibaca dulu sebelum tagihan dibuat
  const [rulesOpen, setRulesOpen] = useState(false)
  usePageTitle('Pembayaran')

  useLeaveGuard(order?.status === 'belum_dibayar' ? { kind: 'unpaid', orderId: order.id, payTo: `/pesanan/${order.id}/bayar` } : null)
  if (!order || !mentor || order.owner !== user?.email) return <Navigate to="/mentor?tab=sesi" replace />
  if (order.status !== 'belum_dibayar') return <Navigate to={`/pesanan/${order.id}`} replace />

  const stat = stats(mentor.id)
  const edit = (path: string) => `/mentor/${mentor.id}/pesan${path}?ubah=${order.id}`

  // Pencet Bayar = buat tagihan (mulai hitung mundur), lalu ke halaman instruksi (QR / nomor VA / buka aplikasi)
  const pay = () => {
    createBill(order.id, method)
    navigate(`/pesanan/${order.id}/instruksi`)
  }

  return (
    <div className="min-h-dvh bg-muted/40 pt-24 sm:pt-28 pb-28 lg:pb-10">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-col gap-3">
        {/* Kepala: kembali + judul */}
        <div className="flex items-center gap-2.5">
          <Link to={edit('/kebutuhan')} aria-label="Kembali ke cerita kebutuhan" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink shadow-xs transition-colors hover:bg-muted">
            <ArrowLeft size={16} aria-hidden />
          </Link>
          <h1 className="flex-1 text-body font-semibold text-ink sm:text-h3">Pembayaran</h1>
        </div>
        <div className="-mt-3">
          <BookingSteps current={2} links={[edit(''), edit('/kebutuhan')]} />
        </div>

        {/* Ringkasan pesanan */}
        <section aria-label="Ringkasan pesanan" className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <Avatar name={mentor.name} size={40} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-small font-semibold text-ink">{mentor.name}</p>
              {stat.rating !== undefined && (
                <p className="flex items-center gap-1 text-caption text-muted-foreground">
                  <Star size={13} className="fill-amber-400 text-amber-500" aria-hidden />
                  {formatRating(stat.rating)}
                </p>
              )}
            </div>
          </div>
          <dl className="mt-2 flex flex-col divide-y divide-border border-t border-border text-small">
            {(
              [
                ['Jadwal', `${formatSlot(order.slot)} · ${mentor.durationMin} menit`, edit('')],
                ['Kebutuhan', order.need, edit('/kebutuhan')],
              ] as const
            ).map(([k, v, to]) => (
              <div key={k} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <dt className="text-caption text-muted-foreground">{k}</dt>
                  <dd className="line-clamp-2 font-medium break-words text-ink">{v}</dd>
                </div>
                <Link to={to} aria-label={`Ubah ${k.toLowerCase()}`} className="-my-1 inline-flex min-h-10 shrink-0 items-center px-2 text-small font-semibold text-primary-darker underline-offset-4 hover:underline">
                  Ubah
                </Link>
              </div>
            ))}
          </dl>
        </section>

        {/* Metode pembayaran */}
        <section aria-labelledby="metode" className="rounded-2xl border border-border bg-card p-4">
          <h2 id="metode" className="text-small font-semibold text-ink">
            Metode pembayaran
          </h2>
          <div className="mt-3 flex flex-col gap-2">
            {payGroups.map((g) => {
              const Icon = groupIcon[g.id]
              const expanded = open === g.id
              const picked = groupOf(method) === g.id
              const single = g.options.length === 1
              return (
                <div key={g.id} className={`rounded-xl border transition-colors duration-200 ${picked ? 'border-primary-darker' : 'border-border'}`}>
                  <button
                    type="button"
                    aria-expanded={single ? undefined : expanded}
                    onClick={() => {
                      setOpen(g.id)
                      if (single) setMethod(g.options[0])
                    }}
                    className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left hover:bg-muted/60"
                  >
                    {single ? <PayLogo method={g.options[0]} className="h-6 w-10 shrink-0" /> : <Icon size={20} strokeWidth={1.75} className="shrink-0 text-primary-darker" aria-hidden />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-small font-semibold text-ink">{g.label}</span>
                      <span className="block truncate text-caption text-muted-foreground">{picked && !single ? methodLabel(method) : g.note}</span>
                    </span>
                    {single ? (
                      <span aria-hidden className={`size-5 shrink-0 rounded-full border-2 ${picked ? 'border-[6px] border-primary-darker' : 'border-input'}`} />
                    ) : (
                      <ChevronDown size={18} className={`shrink-0 text-muted-foreground transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden />
                    )}
                  </button>
                  {!single && expanded && (
                    <div role="radiogroup" aria-label={g.label} className="grid grid-cols-2 gap-2 px-3 pb-3">
                      {g.options.map((o) => {
                        const on = method === o
                        return (
                          <button
                            key={o}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => setMethod(o)}
                            className={`flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3 text-small font-medium text-ink ${on ? 'border-primary-darker bg-primary-subtle' : 'border-border hover:bg-muted'}`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <PayLogo method={o} className="h-5 w-12 shrink-0" />
                              <span className="sr-only">{o}</span>
                            </span>
                            <span aria-hidden className={`size-4 shrink-0 rounded-full border-2 ${on ? 'border-[5px] border-primary-darker' : 'border-input'}`} />
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Rincian biaya (desktop: pindah ke panel kanan) */}
        <section aria-labelledby="rincian" className="rounded-2xl border border-border bg-card p-4 lg:hidden">
          <h2 id="rincian" className="text-small font-semibold text-ink">
            Rincian biaya
          </h2>
          <dl className="mt-3 flex flex-col gap-2 text-small">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Biaya sesi ({mentor.durationMin} menit)</dt>
              <dd className="text-ink tabular-nums">{rupiah(order.price)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Biaya layanan</dt>
              <dd className="text-ink tabular-nums">{rupiah(SERVICE_FEE)}</dd>
            </div>
            <div className="mt-1 flex justify-between gap-3 border-t border-border pt-3">
              <dt className="font-semibold text-ink">Total</dt>
              <dd className="font-semibold text-ink tabular-nums">{rupiah(orderTotal(order.price))}</dd>
            </div>
          </dl>
        </section>

        <p className="flex items-start gap-2 px-1 text-caption text-muted-foreground">
          <ShieldCheck size={16} className="mt-px shrink-0 text-primary-darker" aria-hidden />
          Pembayaran aman. Link Google Meet muncul setelah pembayaran terdeteksi.
        </p>
      </div>

      {/* Bilah bawah: total + bayar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur lg:sticky lg:top-24 lg:mt-15 lg:bottom-auto lg:z-auto lg:rounded-2xl lg:border lg:bg-card lg:shadow-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:flex-col lg:items-stretch lg:p-5">
          {/* Desktop: rincian biaya lengkap */}
          <div className="hidden lg:block">
            <h2 className="text-body font-semibold text-ink">Rincian biaya</h2>
            <dl className="mt-3 flex flex-col gap-2 text-small">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Biaya sesi ({mentor.durationMin} menit)</dt>
                <dd className="text-ink tabular-nums">{rupiah(order.price)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Biaya layanan</dt>
                <dd className="text-ink tabular-nums">{rupiah(SERVICE_FEE)}</dd>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="text-h3 text-ink tabular-nums">{rupiah(orderTotal(order.price))}</dd>
              </div>
            </dl>
            <p className="mt-3 text-caption text-muted-foreground">Metode: {methodLabel(method)}</p>
          </div>
          <div className="min-w-0 lg:hidden">
            <p className="text-caption text-muted-foreground">Total bayar</p>
            <p className="text-body font-semibold text-ink">{rupiah(orderTotal(order.price))}</p>
          </div>
          <Button size="lg" className="min-w-36 shrink-0 lg:w-full" onMouseDown={(e) => e.preventDefault()} onClick={() => (order.billedAt ? pay() : setRulesOpen(true))}>
            {order.billedAt ? 'Simpan metode' : 'Buat pesanan'}
          </Button>
        </div>
      </div>
      </div>
      <Modal sheet open={rulesOpen} onClose={() => setRulesOpen(false)} title="Sebelum membuat pesanan">
        <ul className="flex flex-col gap-2.5">
          {sessionRules.map(({ Icon, title, text }) => (
            <li key={title} className="flex items-start gap-2.5">
              <Icon size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-primary-darker" aria-hidden />
              <span className="min-w-0 text-small leading-snug">
                <span className="font-semibold text-ink">{title}.</span> <span className="text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <Button className="mt-1 w-full" onClick={pay}>
          Mengerti, lanjut bayar
        </Button>
      </Modal>
    </div>
  )
}
