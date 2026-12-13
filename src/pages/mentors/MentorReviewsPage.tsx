import { ArrowLeft, Star } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getMentor } from '../../data/mentors'
import { useReviewStats, useReviews } from '../../data/reviews'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatDate, formatRating } from '../../lib/format'

/** Semua ulasan satu mentor, bisa difilter per jumlah bintang. */
export default function MentorReviewsPage() {
  const { id } = useParams()
  const mentor = getMentor(id)
  const reviews = useReviews(mentor?.id ?? '')
  const stat = useReviewStats()(mentor?.id ?? '')
  const [stars, setStars] = useState<number | null>(null)
  usePageTitle(mentor ? `Ulasan · ${mentor.name}` : 'Ulasan')

  if (!mentor) return <Navigate to="/mentor" replace />

  const count = (n: number) => reviews.filter((r) => r.rating === n).length
  const shown = stars ? reviews.filter((r) => r.rating === stars) : reviews

  return (
    <div className="min-h-dvh bg-muted/40 pt-6 sm:pt-10 pb-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link to={`/mentor/${mentor.id}`} aria-label="Kembali ke profil mentor" className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-ink hover:bg-muted">
            <ArrowLeft size={18} aria-hidden />
          </Link>
          <div className="min-w-0">
            <h1 className="text-h3 text-ink">Ulasan</h1>
            <p className="truncate text-caption text-muted-foreground">{mentor.name}</p>
          </div>
        </div>

        {/* Ringkasan: rata-rata besar + sebaran bintang */}
        {stat.rating !== undefined && (
          <section aria-label="Ringkasan rating" className="flex items-center gap-5 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="shrink-0 text-center">
              <p className="text-h1 leading-none text-ink">{formatRating(stat.rating)}</p>
              <p className="mt-1 flex justify-center gap-0.5" aria-hidden>
                {Array.from({ length: 5 }, (_, k) => (
                  <Star key={k} size={14} className={k < Math.round(stat.rating!) ? 'fill-amber-400 text-amber-500' : 'text-input'} />
                ))}
              </p>
              <p className="mt-1 text-caption text-muted-foreground">{stat.count} ulasan</p>
            </div>
            <ul className="flex min-w-0 flex-1 flex-col gap-1">
              {[5, 4, 3, 2, 1].map((n) => (
                <li key={n} className="flex items-center gap-2 text-caption text-muted-foreground">
                  <span className="w-3 text-right tabular-nums">{n}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(count(n) / reviews.length) * 100}%` }} />
                  </span>
                  <span className="w-4 tabular-nums">{count(n)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Filter bintang */}
        <div role="radiogroup" aria-label="Filter bintang" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          {[null, 5, 4, 3, 2, 1].map((n) => {
            const on = stars === n
            return (
              <button
                key={n ?? 'semua'}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setStars(n)}
                className={`inline-flex min-h-11 shrink-0 items-center gap-1 rounded-full border px-4 text-small font-medium transition-colors ${
                  on ? 'border-primary-darker bg-primary-subtle text-primary-darker' : 'border-border bg-card text-ink hover:bg-muted'
                }`}
              >
                {n ? (
                  <>
                    <Star size={14} className="fill-amber-400 text-amber-500" aria-hidden /> {n}
                    <span className="text-muted-foreground">({count(n)})</span>
                  </>
                ) : (
                  'Semua'
                )}
              </button>
            )
          })}
        </div>

        {shown.length ? (
          <ul className="flex flex-col gap-3">
            {shown.map((r, i) => (
              <li key={i} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-small font-semibold text-ink">
                    {r.name} <span className="font-normal text-muted-foreground">· {r.business}</span>
                  </p>
                  <p className="flex items-center gap-0.5" aria-label={`${r.rating} dari 5 bintang`}>
                    {Array.from({ length: 5 }, (_, k) => (
                      <Star key={k} size={14} className={k < r.rating ? 'fill-amber-400 text-amber-500' : 'text-input'} aria-hidden />
                    ))}
                  </p>
                </div>
                {r.text && <p className="mt-2 text-small text-ink">{r.text}</p>}
                <p className="mt-2 text-caption text-muted-foreground">{formatDate(r.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-small text-muted-foreground">Belum ada ulasan bintang {stars}.</p>
        )}
      </div>
    </div>
  )
}
