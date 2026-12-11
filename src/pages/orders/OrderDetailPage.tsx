import { Ban, Check, CheckCircle2, Copy, CreditCard, Star, Video, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import PageIntro from '../../components/layout/PageIntro'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import { buttonClasses } from '../../components/ui/buttonStyles'
import Field from '../../components/ui/Field'
import StatusBadge from '../../components/ui/StatusBadge'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUser } from '../../lib/authStore'
import { orderTotal } from '../../lib/fees'
import { formatRange, rupiah } from '../../lib/format'
import { updateOrder, useOrder, type Order } from '../../lib/ordersStore'

const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
const dateFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })

function ReviewForm({ order }: { order: Order }) {
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const send = () => {
    if (!rating) return setErr('Pilih jumlah bintang dulu, 1 sampai 5.')
    updateOrder(order.id, { review: { rating, text: text.trim(), createdAt: new Date().toISOString() } })
  }
  return (
    <div className="flex flex-col gap-3">
      <fieldset>
        <legend className="text-small font-semibold text-ink">Seberapa membantu sesinya?</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} bintang`}
              aria-pressed={rating === n}
              onClick={() => {
                setRating(n)
                setErr('')
              }}
              className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-muted"
            >
              <Star size={26} strokeWidth={1.5} className={n <= rating ? 'fill-amber-400 text-amber-500' : 'text-input'} aria-hidden />
            </button>
          ))}
        </div>
        {err && (
          <p role="alert" className="mt-1 text-caption text-ink">
            {err}
          </p>
        )}
      </fieldset>
      <Field label="Ceritakan pengalamanmu" optional multiline placeholder="Contoh: Mentornya kasih langkah promosi yang bisa langsung saya coba." value={text} onChange={(e) => setText(e.target.value)} />
      <div>
        <Button size="sm" onClick={send}>
          Kirim ulasan
        </Button>
      </div>
    </div>
  )
}

/** Detail pesanan dalam satu kotak: status, mentor, jadwal, total, dan link Meet. */
export default function OrderDetailPage() {
  const { id } = useParams()
  const order = useOrder(id)
  const user = useUser()
  const mentor = getMentor(order?.mentorId)
  const location = useLocation()
  const failed = (location.state as { baru?: 'gagal' } | null)?.baru === 'gagal'
  const [copied, setCopied] = useState(false)
  usePageTitle('Detail pesanan')

  if (!order || !mentor || order.owner !== user?.email) {
    return (
      <PageIntro title="Pesanan tidak ditemukan" intro="Pesanan ini tidak ada di akunmu.">
        <Link to="/mentor?tab=sesi" className={`${buttonClasses('primary', 'md')} mt-6`}>
          Lihat sesi saya
        </Link>
      </PageIntro>
    )
  }

  const link = order.meetLink ? `https://${order.meetLink}` : ''
  const copy = () => {
    navigator.clipboard?.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // Satu kalimat status di atas kotak
  const status = {
    belum_dibayar: { Icon: CreditCard, tone: 'text-amber-600', text: `Bayar sebelum pukul ${timeFmt.format(new Date(order.payBefore))}, lewat dari itu otomatis batal.` },
    dikonfirmasi: { Icon: CheckCircle2, tone: 'text-primary-darker', text: 'Sesi terjadwal. Pengingat dikirim H-1 dan 1 jam sebelum sesi.' },
    selesai: { Icon: CheckCircle2, tone: 'text-muted-foreground', text: order.review ? 'Sesi selesai. Terima kasih atas ulasanmu.' : 'Sesi selesai. Beri ulasan untuk mentor.' },
    dibatalkan: { Icon: Ban, tone: 'text-muted-foreground', text: 'Tidak dibayar dalam 1 jam, jadi dibatalkan. Tidak ada dana terpotong.' },
  }[order.status]

  const rows: [string, string][] = [
    ['Jadwal', `${dateFmt.format(new Date(order.slot))}, ${formatRange(order.slot, mentor.durationMin)} WIB`],
    ['Total', `${rupiah(orderTotal(order.price))}${order.payMethod ? ` · ${order.payMethod}` : ''}`],
    ['Kode', order.id],
  ]

  return (
    <div className="min-h-dvh bg-muted/40 pt-24 pb-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <h1 className="flex-1 text-h3 text-ink sm:text-h2">Detail pesanan</h1>
          <StatusBadge status={order.status} />
        </div>

        {failed && order.status === 'belum_dibayar' && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-destructive-subtle/50 px-4 py-3 text-small text-ink">
            <XCircle size={18} className="mt-px shrink-0 text-destructive" aria-hidden />
            Pembayaran gagal. Saldo tidak terpotong, coba lagi.
          </p>
        )}

        <section aria-label="Detail pesanan" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <p className="flex items-start gap-2 text-small text-ink">
            <status.Icon size={18} className={`mt-px shrink-0 ${status.tone}`} aria-hidden />
            <span>
              {status.text}
              {order.status === 'belum_dibayar' && (
                <>
                  {' '}
                  <Link to={`/pesanan/${order.id}/bayar`} className="font-semibold text-primary-darker underline underline-offset-4">
                    Bayar sekarang
                  </Link>
                </>
              )}
            </span>
          </p>

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <Avatar name={mentor.name} size={48} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
            <div className="min-w-0">
              <p className="truncate text-body font-semibold text-ink">{mentor.name}</p>
              <p className="text-caption text-muted-foreground">{mentor.durationMin} menit · Google Meet</p>
            </div>
          </div>

          <dl className="flex flex-col gap-2 text-small">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="shrink-0 text-muted-foreground">{k}</dt>
                <dd className="line-clamp-2 min-w-0 text-right font-medium break-words text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          {order.status === 'dikonfirmasi' && order.meetLink && (
            <div className="flex items-center gap-2 rounded-xl border border-primary-lighter bg-primary-subtle p-2 pl-3">
              <Video size={18} className="shrink-0 text-primary-darker" aria-hidden />
              <a href={link} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-small font-medium text-primary-darker underline underline-offset-4">
                {order.meetLink.replace('meet.google.com/', '')}
              </a>
              <button type="button" onClick={copy} aria-label="Salin link Google Meet" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-card px-3 text-small font-medium text-ink hover:bg-muted">
                {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
                {copied ? 'Tersalin' : 'Salin'}
              </button>
            </div>
          )}

          {order.status === 'selesai' && !order.review && (
            <div className="border-t border-border pt-4">
              <ReviewForm order={order} />
            </div>
          )}
        </section>

        {/* Khusus prototipe: belum ada backend untuk menandai sesi selesai */}
        {order.status === 'dikonfirmasi' && (
          <button type="button" onClick={() => updateOrder(order.id, { status: 'selesai' })} className="self-start px-1 text-caption text-muted-foreground underline underline-offset-4 hover:text-ink">
            Simulasi: tandai sesi selesai
          </button>
        )}

        {/* Arah lanjut di bawah tengah, bukan kembali ke langkah pemesanan */}
        <div className="mt-2 flex flex-col items-center gap-2">
          <Link to="/mentor?tab=sesi" replace className={`${buttonClasses('primary', 'lg')} w-full sm:w-auto sm:min-w-64`}>
            Lihat sesi saya
          </Link>
          <Link to="/" replace className="inline-flex min-h-11 items-center px-3 text-small font-medium text-muted-foreground underline underline-offset-4 hover:text-ink">
            Kembali ke beranda
          </Link>
        </div>
      </div>

    </div>
  )
}
