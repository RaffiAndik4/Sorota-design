import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'

const labels = ['Jadwal', 'Kebutuhan', 'Bayar']

// Penanda progres pemesanan: 3 kolom sama lebar, bulatan di tengah kolom, label di bawahnya.
// Langkah selesai bisa diklik untuk kembali, langkah berikutnya abu-abu.
export function BookingSteps({ current, links = [] }: { current: 0 | 1 | 2; links?: (string | undefined)[] }) {
  return (
    <nav aria-label="Langkah pemesanan" className="mt-4">
      <ol className="grid grid-cols-3">
        {labels.map((label, i) => {
          const done = i < current
          const now = i === current
          const body = (
            <span className="flex flex-col items-center gap-1.5">
              <span
                className={`relative z-10 inline-flex size-7 items-center justify-center rounded-full text-caption font-semibold ring-4 ring-muted/40 ${
                  done ? 'bg-primary-darker text-white' : now ? 'bg-ink text-white' : 'border border-border bg-card text-muted-foreground'
                }`}
              >
                {done ? <Check size={14} strokeWidth={3} aria-hidden /> : i + 1}
              </span>
              <span className={`text-caption ${now ? 'font-semibold text-ink' : done ? 'text-ink' : 'text-muted-foreground'}`}>{label}</span>
            </span>
          )
          return (
            <li key={label} className="relative flex justify-center" aria-current={now ? 'step' : undefined}>
              {/* Garis ke langkah berikutnya: dari tengah kolom ini ke tengah kolom berikutnya */}
              {i < labels.length - 1 && <span aria-hidden className={`absolute top-3.5 left-1/2 h-0.5 w-full -translate-y-1/2 ${done ? 'bg-primary-darker' : 'bg-border'}`} />}
              {done && links[i] ? (
                <Link to={links[i]!} replace className="rounded-lg hover:opacity-80" aria-label={`${label}, selesai. Ubah`}>
                  {body}
                </Link>
              ) : (
                <span aria-label={`${label}${done ? ', selesai' : now ? ', langkah sekarang' : ''}`}>{body}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
