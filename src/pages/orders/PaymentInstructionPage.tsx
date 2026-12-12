import { AlertTriangle, ArrowLeft, Check, ChevronDown, Clock, Copy, Download, ExternalLink, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { BookingSteps } from '../../components/ui/BookingSteps'
import Button from '../../components/ui/Button'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUser } from '../../lib/authStore'
import { orderTotal } from '../../lib/fees'
import { formatSlot, rupiah } from '../../lib/format'
import { updateOrder, useOrder } from '../../lib/ordersStore'
import PayLogo from '../../components/orders/PayLogo'
import { useLeaveGuard } from '../../lib/leaveGuard'
import { groupOf, methodLabel, useCountdown, vaNumber, vaSteps } from '../../lib/payMethods'

const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })

function qrBits(seed: string, count: number) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    h = (h * 1103515245 + 12345) >>> 0
    out.push((h >>> 16) & 1)
  }
  return out
}

/** QR tiruan untuk prototipe: pola tetap per kode pesanan, dengan tiga penanda sudut. */
function FakeQr({ seed }: { seed: string }) {
  const n = 25
  const bits = qrBits(seed, n * n)
  const finder = (x: number, y: number) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7)
  const cells: [number, number][] = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && bits[y * n + x]) cells.push([x, y])
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} className="size-44 rounded-xl bg-white" role="img" aria-label="Kode QR pembayaran">
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#111" />
      ))}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x + 0.5} y={y + 0.5} width="6" height="6" fill="none" stroke="#111" strokeWidth="1" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#111" />
        </g>
      ))}
    </svg>
  )
}

function CopyBtn({ text, label, copied, onCopy }: { text: string; label: string; copied: boolean; onCopy: (t: string) => void }) {
  return (
    <button type="button" onClick={() => onCopy(text)} aria-label={label} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-small font-medium text-ink hover:bg-muted">
      {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      {copied ? 'Tersalin' : 'Salin'}
    </button>
  )
}

/** Halaman instruksi pembayaran: tagihan sudah dibuat, tinggal bayar sesuai metode lalu cek status. */
export default function PaymentInstructionPage() {
  const { id } = useParams()
  const order = useOrder(id)
  const user = useUser()
  const mentor = getMentor(order?.mentorId)
  const left = useCountdown(order?.payBefore ?? '')
  const [copied, setCopied] = useState('')
  const [checking, setChecking] = useState(false)
  const [notYet, setNotYet] = useState(false)
  const [justPaid, setJustPaid] = useState(false)
  usePageTitle('Instruksi pembayaran')

  useLeaveGuard(order?.status === 'belum_dibayar' ? { kind: 'unpaid', orderId: order.id, payTo: `/pesanan/${order.id}/instruksi` } : null)
  if (!order || !mentor || order.owner !== user?.email) return <Navigate to="/mentor?tab=sesi" replace />
  if (order.status !== 'belum_dibayar') return <Navigate to={`/pesanan/${order.id}`} replace state={justPaid ? { baru: 'bayar' } : undefined} />
  if (!order.payMethod) return <Navigate to={`/pesanan/${order.id}/bayar`} replace />

  const method = order.payMethod
  const group = groupOf(method)
  const total = orderTotal(order.price)
  const va = group === 'va' ? vaNumber(method, order.id) : ''

  const copy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(''), 1500)
  }

  // Prototipe: "Cek status" = pembayaran terdeteksi berhasil
  const check = (ok: boolean) => {
    setChecking(true)
    setNotYet(false)
    setTimeout(() => {
      if (!ok) {
        setChecking(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return setNotYet(true)
      }
      const code = () => Math.random().toString(36).slice(2, 5)
      // Cukup ubah status; penjaga di atas memindahkan ke Detail pesanan + penanda "baru bayar" (animasi berhasil)
      setJustPaid(true)
      updateOrder(order.id, { status: 'dikonfirmasi', meetLink: `meet.google.com/${code()}-${code()}${code().slice(0, 1)}-${code()}` })
    }, 800)
  }

  return (
    <div className="min-h-dvh bg-muted/40 pt-24 sm:pt-28 pb-28 lg:pb-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-3 px-4 sm:px-6 lg:max-w-xl">
        <div className="flex items-center gap-2.5">
          <Link to={`/pesanan/${order.id}/bayar`} replace aria-label="Ganti metode pembayaran" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink shadow-xs transition-colors hover:bg-muted">
            <ArrowLeft size={16} aria-hidden />
          </Link>
          <h1 className="flex-1 text-body font-semibold text-ink sm:text-h3">Selesaikan pembayaran</h1>
        </div>
        <div className="-mt-3">
          <BookingSteps current={2} />
        </div>

        {/* Gagal: tampil paling atas, kuning (peringatan, bukan kesalahan fatal) dengan arahan langkah berikutnya */}
        {notYet && (
          <div role="alert" className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <AlertTriangle size={18} aria-hidden />
            </span>
            <p className="min-w-0 text-caption leading-snug text-amber-900">
              <span className="block text-small font-semibold">Pembayaran belum berhasil</span>
              Selesaikan pembayaran, lalu cek status lagi.
            </p>
          </div>
        )}

        {/* Batas waktu: hitung mundur mulai dari sini, karena tagihan baru saja dibuat */}
        <div role="timer" aria-label={`Sisa waktu bayar ${left}`} className="flex items-center justify-between gap-3 rounded-2xl bg-amber-100 px-4 py-3">
          <span className="flex items-center gap-2 text-small text-ink">
            <Clock size={18} aria-hidden />
            Bayar sebelum {timeFmt.format(new Date(order.payBefore))}
          </span>
          <span className="text-body font-semibold text-ink tabular-nums">{left}</span>
        </div>

        {/* Metode terpilih: logo + nama + "Ubah" di satu baris (pola checkout umum, mudah dikenali & dikoreksi) */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3">
          <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-border bg-white px-1.5">
            <PayLogo method={method} className="h-6 w-full" center />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-caption text-muted-foreground">Metode pembayaran</span>
            <span className="block truncate text-small font-semibold text-ink">{methodLabel(method)}</span>
          </span>
          <Link to={`/pesanan/${order.id}/bayar`} replace className="shrink-0 rounded-lg px-2 py-2 text-small font-semibold text-primary-darker hover:bg-primary-subtle">
            Ubah
          </Link>
        </div>

        <section aria-label="Tagihan" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-caption text-muted-foreground">Total bayar</p>
              <p className="text-h3 text-ink tabular-nums">{rupiah(total)}</p>
            </div>
            <CopyBtn text={String(total)} label="Salin nominal" copied={copied === 'total'} onCopy={(t) => copy('total', t)} />
          </div>
          <p className="-mt-2 text-caption text-muted-foreground">
            Sesi dengan {mentor.name}, {formatSlot(order.slot)}
          </p>

          <div className="border-t border-border pt-4">
            {group === 'qris' && (
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="rounded-2xl border border-border p-3">
                  <FakeQr seed={order.id} />
                </div>
                <p className="text-small text-muted-foreground">Scan pakai aplikasi bank atau e-wallet apa pun.</p>
                <button type="button" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-small font-medium text-ink hover:bg-muted">
                  <Download size={16} aria-hidden /> Simpan QR
                </button>
              </div>
            )}

            {group === 'va' && (
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-caption text-muted-foreground">Nomor Virtual Account {method}</p>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-h3 tracking-wide text-ink tabular-nums">{va.replace(/(\d{4})(?=\d)/g, '$1 ')}</p>
                    <CopyBtn text={va} label="Salin nomor Virtual Account" copied={copied === 'va'} onCopy={(t) => copy('va', t)} />
                  </div>
                </div>
                <div className="flex flex-col divide-y divide-border rounded-xl border border-border">
                  {Object.entries(vaSteps).map(([name, steps], i) => (
                    <details key={name} open={i === 0} className="group px-3">
                      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-small font-semibold text-ink">
                        Cara bayar lewat {name}
                        <ChevronDown size={18} className="text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <ol className="list-decimal pb-3 pl-5 text-small text-muted-foreground marker:text-ink">
                        {steps.map((t) => (
                          <li key={t} className="py-0.5">
                            {t}
                          </li>
                        ))}
                      </ol>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {group === 'ewallet' && (
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-small text-muted-foreground">Kamu akan diarahkan ke aplikasi {method} untuk menyetujui pembayaran.</p>
                <Button type="button" size="lg" variant="secondary" className="w-full">
                  <ExternalLink size={18} aria-hidden /> Buka aplikasi {method}
                </Button>
              </div>
            )}
          </div>
        </section>


        {/* Khusus prototipe: mencoba status gagal/belum masuk (selalu tampil, kecil) */}
        <button type="button" disabled={checking} onClick={() => check(false)} className="self-center px-1 text-[11px] text-muted-foreground/80 underline underline-offset-4 hover:text-ink">
          Simulasi: pembayaran gagal
        </button>
      </div>

      {/* Bilah bawah: cek status */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl flex-col gap-1 px-4 py-3 sm:px-6">
          <Button size="lg" className="w-full" loading={checking} onMouseDown={(e) => e.preventDefault()} onClick={() => check(true)}>
            <RefreshCw size={18} aria-hidden /> Cek status pembayaran
          </Button>
        </div>
      </div>
    </div>
  )
}
