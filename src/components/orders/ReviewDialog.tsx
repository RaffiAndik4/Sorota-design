import { CheckCircle2, Star } from 'lucide-react'
import { useState } from 'react'
import { getMentor } from '../../data/mentors'
import { updateOrder, type Order } from '../../lib/ordersStore'
import Avatar from '../ui/Avatar'
import Button from '../ui/Button'
import Field from '../ui/Field'
import Modal from '../ui/Modal'

const meaning = ['', 'Kurang membantu', 'Cukup membantu', 'Membantu', 'Sangat membantu', 'Luar biasa']

/** Beri rating + ulasan singkat untuk sesi yang sudah selesai. Bintang wajib, cerita opsional. */
export default function ReviewDialog({ order, open, onClose }: { order: Order; open: boolean; onClose: () => void }) {
  const mentor = getMentor(order.mentorId)
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState('')
  const [sent, setSent] = useState(false)
  const shown = hover || rating

  const send = () => {
    if (!rating) return
    updateOrder(order.id, { review: { rating, text: text.trim(), createdAt: new Date().toISOString() } })
    setSent(true)
    setTimeout(onClose, 1200)
  }

  return (
    <Modal open={open} onClose={onClose} title={sent ? 'Terima kasih!' : 'Beri ulasan'}>
      {sent ? (
        <p className="flex items-center gap-2 text-small text-ink" role="status">
          <CheckCircle2 size={20} className="shrink-0 text-primary-darker" aria-hidden />
          Ulasanmu membantu UMKM lain memilih mentor.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar name={mentor?.name ?? '?'} size={40} tone={mentor?.index ?? 0} src={mentor?.photo} pos={mentor?.photoPos} />
            <p className="min-w-0 text-small text-muted-foreground">
              Sesi dengan <span className="font-semibold text-ink">{mentor?.name}</span>
            </p>
          </div>

          <fieldset className="flex flex-col items-center gap-1">
            <legend className="sr-only">Rating sesi</legend>
            <div className="flex" onMouseLeave={() => setHover(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} bintang, ${meaning[n].toLowerCase()}`}
                  aria-pressed={rating === n}
                  onMouseEnter={() => setHover(n)}
                  onClick={() => setRating(n)}
                  className="inline-flex size-12 items-center justify-center rounded-lg"
                >
                  <Star size={32} strokeWidth={1.5} className={`transition-colors ${n <= shown ? 'fill-amber-400 text-amber-500' : 'text-input'}`} aria-hidden />
                </button>
              ))}
            </div>
            <p className="min-h-5 text-small font-medium text-ink" aria-live="polite">
              {shown ? meaning[shown] : <span className="text-muted-foreground">Pilih bintang</span>}
            </p>
          </fieldset>

          <Field label="Ceritakan pengalamanmu" optional multiline placeholder="Apa yang paling membantu dari sesinya?" value={text} onChange={(e) => setText(e.target.value)} />

          <Button size="lg" className="w-full disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100" disabled={!rating} onClick={send}>
            Kirim ulasan
          </Button>
        </div>
      )}
    </Modal>
  )
}
