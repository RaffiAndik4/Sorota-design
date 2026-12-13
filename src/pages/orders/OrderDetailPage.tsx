import { ArrowLeft, Ban, CalendarX2, Check, CheckCircle2, Copy, CreditCard, Hourglass, Star, Video, XCircle } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import PageIntro from '../../components/layout/PageIntro'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { buttonClasses } from '../../components/ui/buttonStyles'
import PaymentSuccess from '../../components/orders/PaymentSuccess'
import ReviewDialog from '../../components/orders/ReviewDialog'
import StatusBadge from '../../components/ui/StatusBadge'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUser } from '../../lib/authStore'
import { orderTotal } from '../../lib/fees'
import { formatRange, rupiah } from '../../lib/format'
import { isDemo } from '../../lib/demo'
import { CANCEL_LIMIT_MS, sessionRules } from '../../lib/sessionRules'
import { updateOrder, useOrder, acceptOrder, declineOrder, respondBy } from '../../lib/ordersStore'

const cancelFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false })
const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false })
const dateFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })

const tips = sessionRules

/** Detail pesanan dalam satu kotak: status, mentor, jadwal, total, dan link Meet. */
export default function OrderDetailPage() {
  const { id } = useParams()
  const order = useOrder(id)
  const user = useUser()
  const mentor = getMentor(order?.mentorId)
  const location = useLocation()
  const baru = (location.state as { baru?: 'gagal' | 'bayar' } | null)?.baru
  const failed = baru === 'gagal'
  // Baru saja bayar: tampilkan animasi berhasil sekali, lalu hapus penandanya supaya tidak muncul lagi saat dimuat ulang
  const [success, setSuccess] = useState(baru === 'bayar')
  const navigate = useNavigate()
  const doneSuccess = useCallback(() => {
    setSuccess(false)
    navigate(location.pathname, { replace: true, state: null })
  }, [navigate, location.pathname])
  const [copied, setCopied] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [now] = useState(() => Date.now())
  usePageTitle('Detail pesanan')

  if (!order || !mentor || order.owner !== user?.email) {
    return (
      <PageIntro title="Pesanan tidak ditemukan" intro="Pesanan ini tidak ada di akunmu.">
        <Link to="/sesi" className={`${buttonClasses('primary', 'md')} mt-6`}>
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
    menunggu: { Icon: Hourglass, tone: 'text-amber-600', text: `Pembayaran berhasil. Menunggu mentor menerima, paling lambat ${cancelFmt.format(respondBy(order))} WIB. Kalau ditolak atau tidak dijawab, dana kembali penuh.` },
    dikonfirmasi: { Icon: CheckCircle2, tone: 'text-primary-darker', text: 'Sesi terjadwal. Pengingat dikirim H-1 dan 1 jam sebelum sesi.' },
    selesai: { Icon: CheckCircle2, tone: 'text-muted-foreground', text: order.review ? 'Sesi selesai. Terima kasih atas ulasanmu.' : 'Sesi selesai. Beri ulasan untuk mentor.' },
    dibatalkan: { Icon: Ban, tone: 'text-muted-foreground', text: order.cancelReason === 'mentor' ? `Mentor tidak bisa menerima sesi ini${order.declineReason ? ` (${order.declineReason.toLowerCase()})` : ''}. Dana dikembalikan penuh dalam 1–3 hari kerja.` : order.cancelReason === 'mentor_telat' ? 'Mentor belum menjawab sampai batas waktu, jadi sesi dibatalkan. Dana dikembalikan penuh dalam 1–3 hari kerja.' : order.cancelReason === 'pengguna' ? (order.payMethod ? 'Kamu membatalkan sesi ini. Dana dikembalikan dalam 1–3 hari kerja.' : 'Kamu membatalkan pesanan ini. Tidak ada dana terpotong.') : 'Tidak dibayar dalam 1 jam, jadi dibatalkan. Tidak ada dana terpotong.' },
  }[order.status]

  const rows: [string, string][] = [
    ['Jadwal', `${dateFmt.format(new Date(order.slot))}, ${formatRange(order.slot, mentor.durationMin)} WIB`],
    ['Total', `${rupiah(orderTotal(order.price))}${order.payMethod ? ` · ${order.payMethod}` : ''}`],
    ['Kode', order.id],
  ]

  return (
    <div className="min-h-dvh bg-muted/40 pt-24 sm:pt-28 pb-10">
      {success && <PaymentSuccess onDone={doneSuccess} />}
      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Link to="/" replace aria-label="Kembali ke beranda" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink shadow-xs transition-colors hover:bg-muted">
            <ArrowLeft size={16} aria-hidden />
          </Link>
          <h1 className="flex-1 text-body font-semibold text-ink sm:text-h3">Detail pesanan</h1>
          <StatusBadge status={order.status} />
        </div>

        {failed && order.status === 'belum_dibayar' && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-destructive-subtle/50 px-4 py-3 text-small text-ink">
            <XCircle size={18} className="mt-px shrink-0 text-destructive" aria-hidden />
            Pembayaran gagal. Saldo tidak terpotong, coba lagi.
          </p>
        )}

        {/* Kotak utama hijau: menandai info terpenting (jadwal & link sesi) */}
        <section aria-label="Detail pesanan" className="flex flex-col gap-4 rounded-2xl border border-primary-light bg-primary-lighter p-4 sm:p-5 [&_.text-muted-foreground]:text-ink/70">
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

          <div className="flex items-center gap-3 border-t border-primary-light pt-4">
            <Avatar name={mentor.name} size={40} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
            <div className="min-w-0">
              <p className="truncate text-small font-semibold text-ink">{mentor.name}</p>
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
            // Kartu link Meet: label jelas "Google Meet", alamat lengkap, dan dua aksi (Gabung / Salin)
            <div className="rounded-xl border border-primary-lighter bg-card p-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-primary-darker">
                  <Video size={20} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-small font-semibold text-ink">Link Google Meet</p>
                  <p className="truncate text-caption text-muted-foreground">{order.meetLink}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href={link} target="_blank" rel="noreferrer" className={`${buttonClasses('primary', 'md')} w-full`}>
                  Gabung
                </a>
                <button type="button" onClick={copy} aria-label="Salin link Google Meet" className={`${buttonClasses('secondary', 'md')} w-full`}>
                  {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
                  {copied ? 'Tersalin' : 'Salin link'}
                </button>
              </div>
            </div>
          )}

          {/* Catatan mentor setelah sesi: ringkasan & langkah berikutnya */}
          {order.status === 'selesai' && order.mentorNote && (
            <div className="flex flex-col gap-1 border-t border-border pt-4">
              <span className="text-small font-semibold text-ink">Catatan dari mentor</span>
              <p className="text-small whitespace-pre-line text-ink">{order.mentorNote}</p>
            </div>
          )}

          {/* Ulasan: satu pola yang sama dengan Sesi saya (pop-up) */}
          {order.status === 'selesai' && (
            <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
              {order.review ? (
                <span className="flex items-center gap-2 text-small text-ink">
                  Ulasanmu
                  <span className="inline-flex" aria-label={`${order.review.rating} bintang`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={16} className={n <= order.review!.rating ? 'fill-amber-400 text-amber-500' : 'text-input'} aria-hidden />
                    ))}
                  </span>
                </span>
              ) : (
                <>
                  <span className="text-small text-ink">Bagaimana sesinya?</span>
                  <Button size="sm" icon={<Star size={16} aria-hidden />} onClick={() => setReviewing(true)}>
                    Beri ulasan
                  </Button>
                </>
              )}
            </div>
          )}
          {reviewing && <ReviewDialog order={order} open={reviewing} onClose={() => setReviewing(false)} />}
        </section>

        {/* Khusus prototipe: belum ada backend untuk menandai sesi selesai */}
        {order.status === 'dikonfirmasi' && (
          <section aria-labelledby="sebelum-sesi" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h2 id="sebelum-sesi" className="text-small font-semibold text-ink">
              Sebelum sesi dimulai
            </h2>
            {/* 4 aturan dalam kisi 2x2: ikon seragam (ukuran, warna, bingkai) supaya mudah dipindai */}
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {tips.map(({ Icon, title, text }) => (
                <li key={title} className="flex items-start gap-3 rounded-xl bg-muted/50 p-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card text-primary-darker ring-1 ring-primary-lighter">
                    <Icon size={18} strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-small font-semibold text-ink">{title}</span>
                    <span className="block text-caption text-muted-foreground">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Modal open={cancelOpen} onClose={() => setCancelOpen(false)} title="Batalkan sesi ini?">
          {/* Pilihan aman (Tidak jadi) di atas & tombol merah di bawah: cegah salah pencet */}
          <p className="text-small text-muted-foreground">Jadwal akan dilepas untuk orang lain. Dana dikembalikan ke metode pembayaranmu dalam 1–3 hari kerja.</p>
          <div className="flex flex-col gap-2">
            <Button size="lg" variant="secondary" onClick={() => setCancelOpen(false)}>
              Tidak jadi
            </Button>
            <Button
              size="lg"
              className="border-transparent! bg-red-600! text-white! hover:bg-red-700!"
              onClick={() => {
                updateOrder(order.id, { status: 'dibatalkan', cancelReason: 'pengguna' })
                setCancelOpen(false)
              }}
            >
              Ya, batalkan sesi
            </Button>
          </div>
        </Modal>

        {/* Prototipe: belum ada mentor sungguhan, jadi jawaban mentor disimulasikan */}
        {order.status === 'menunggu' && (
          <p className="self-start px-1 text-[11px] text-muted-foreground">
            Simulasi:{' '}
            <button type="button" onClick={() => acceptOrder(order.id)} className="underline underline-offset-4 hover:text-ink">
              mentor menerima
            </button>{' '}
            ·{' '}
            <button type="button" onClick={() => declineOrder(order.id, 'Jadwal bentrok')} className="underline underline-offset-4 hover:text-ink">
              mentor menolak
            </button>
          </p>
        )}

        {isDemo() && order.status === 'dikonfirmasi' && (
          <button type="button" onClick={() => updateOrder(order.id, { status: 'selesai' })} className="self-start px-1 text-caption text-muted-foreground underline underline-offset-4 hover:text-ink">
            Simulasi: tandai sesi selesai
          </button>
        )}

        {/* Arah lanjut di bawah tengah, bukan kembali ke langkah pemesanan */}
        <div className="mt-2 flex flex-col items-center gap-2">
          <Link to="/sesi" replace className={`${buttonClasses('primary', 'lg')} w-full sm:w-auto sm:min-w-64`}>
            Lihat sesi saya
          </Link>
        </div>

        {/* Aksi pembatalan: terpisah dari info, tombol merah penuh supaya jelas ini aksi berisiko;
            batas waktu ditulis jelas supaya pengguna tahu sampai kapan bisa batal (visibility + error prevention) */}
        {(order.status === 'dikonfirmasi' || order.status === 'menunggu') &&
          (new Date(order.slot).getTime() - now > CANCEL_LIMIT_MS ? (
            <div className="mt-2 flex flex-col items-center gap-1.5 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-small font-semibold text-white transition-colors duration-200 hover:bg-red-700 sm:w-auto sm:min-w-64"
              >
                <CalendarX2 size={16} aria-hidden /> Batalkan sesi
              </button>
              <p className="text-caption text-muted-foreground">
                Bisa dibatalkan sampai {cancelFmt.format(new Date(new Date(order.slot).getTime() - CANCEL_LIMIT_MS))} WIB
              </p>
            </div>
          ) : (
            <p className="text-center text-caption text-muted-foreground">Kurang dari 2 jam lagi, sesi tidak bisa dibatalkan.</p>
          ))}
      </div>

    </div>
  )
}
