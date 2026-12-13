import { ArrowLeft, CalendarDays, ChevronDown, ChevronRight, Clock, Star, Video, Zap } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageIntro from '../../components/layout/PageIntro'
import Avatar from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { buttonClasses } from '../../components/ui/buttonStyles'
import { categoryLabel, getMentor, mentorDays } from '../../data/mentors'
import { useReviewStats, useReviews } from '../../data/reviews'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatRating, formatSlot, rupiah } from '../../lib/format'

/** Profil singkat: identitas + info sesi, deskripsi bisa dibuka, cuplikan ulasan, tombol pesan menempel di bawah. */
export default function MentorProfilePage() {
  const { id } = useParams()
  const mentor = getMentor(id)
  usePageTitle(mentor ? mentor.name : 'Mentor tidak ditemukan')
  const reviews = useReviews(mentor?.id ?? '')
  const stat = useReviewStats()(mentor?.id ?? '')
  const [more, setMore] = useState(false)
  // Jadwal kosong terdekat untuk panel desktop
  const nextSlot = mentor ? mentorDays(mentor).flatMap((d) => d.times)[0] : undefined

  if (!mentor) {
    return (
      <PageIntro title="Mentor tidak ditemukan" intro="Profil yang kamu cari tidak ada atau sudah dipindahkan.">
        <Link to="/mentor" className={`${buttonClasses('primary', 'md')} mt-6`}>
          Lihat semua mentor
        </Link>
      </PageIntro>
    )
  }

  return (
    <div className="min-h-dvh bg-muted/40 pt-6 sm:pt-10 pb-32 lg:pb-10">
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:grid lg:max-w-5xl lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
      <div className="flex min-w-0 flex-col gap-4">
        <Link to="/mentor" aria-label="Kembali ke daftar mentor" className="inline-flex size-11 items-center justify-center rounded-full border border-border bg-card text-ink hover:bg-muted">
          <ArrowLeft size={18} aria-hidden />
        </Link>

        {/* Identitas + info sesi */}
        <section aria-label="Profil mentor" className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex gap-4 p-4 sm:p-5">
            <Avatar name={mentor.name} size={96} tone={mentor.index} shape="square" src={mentor.photo} pos={mentor.photoPos} />
            <div className="min-w-0">
              <Badge>{categoryLabel(mentor.category)}</Badge>
              <h1 className="mt-2 text-h3 text-ink sm:text-h2">{mentor.name}</h1>
              <p className="mt-1 line-clamp-2 text-small text-muted-foreground">{mentor.headline}</p>
            </div>
          </div>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-border bg-primary-subtle/60 px-4 py-3 text-small text-ink sm:px-5">
            {stat.rating !== undefined && (
              <li className="flex items-center gap-1.5">
                <Star size={16} className="fill-amber-400 text-amber-500" aria-hidden />
                <b className="font-semibold">{formatRating(stat.rating)}</b>
                <span className="text-muted-foreground">({stat.count})</span>
              </li>
            )}
            <li className="flex items-center gap-1.5">
              <Clock size={16} className="text-primary-darker" aria-hidden /> {mentor.durationMin} menit
            </li>
            <li className="flex items-center gap-1.5">
              <Video size={16} className="text-primary-darker" aria-hidden /> Google Meet
            </li>
          </ul>
        </section>

        {/* Deskripsi: ringkas, bisa dibuka untuk melihat lengkap */}
        <section aria-labelledby="tentang" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <h2 id="tentang" className="text-body font-semibold text-ink">
            Tentang mentor
          </h2>
          <p className={`mt-2 text-small leading-relaxed text-muted-foreground ${more ? '' : 'line-clamp-3'}`}>{mentor.summary}</p>
          {more && (
            <div id="tentang-lengkap" className="mt-4 flex flex-col gap-4">
              {mentor.highlights.length > 0 && (
                <div>
                  <h3 className="text-small font-semibold text-ink">Pengalaman</h3>
                  <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-small text-muted-foreground">
                    {mentor.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="text-small font-semibold text-ink">Keahlian</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {mentor.topics.map((t) => (
                    <li key={t} className="rounded-full border border-border px-3 py-1 text-caption text-ink">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          <button
            type="button"
            aria-expanded={more}
            aria-controls="tentang-lengkap"
            onClick={() => setMore((m) => !m)}
            className="mt-2 inline-flex min-h-11 items-center gap-1 text-small font-semibold text-primary-darker"
          >
            {more ? 'Tutup' : 'Lihat selengkapnya'}
            <ChevronDown size={16} className={`transition-transform ${more ? 'rotate-180' : ''}`} aria-hidden />
          </button>
        </section>

        {/* Rata-rata ulasan; daftar ulasan di halaman sendiri */}
        <section aria-labelledby="ulasan" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="ulasan" className="text-body font-semibold text-ink">
              Ulasan
            </h2>
            {reviews.length > 0 && (
              <Link to={`/mentor/${mentor.id}/ulasan`} className="inline-flex min-h-11 items-center gap-0.5 text-small font-semibold text-primary-darker">
                Lihat semua <ChevronRight size={16} aria-hidden />
              </Link>
            )}
          </div>
          {/* Rata-rata ulasan mentor */}
          {stat.rating !== undefined && (
            <div className="mt-1 flex items-center gap-3">
              <p className="text-h2 leading-none text-ink">{formatRating(stat.rating)}</p>
              <div>
                <p className="flex gap-0.5" aria-hidden>
                  {Array.from({ length: 5 }, (_, k) => (
                    <Star key={k} size={16} className={k < Math.round(stat.rating!) ? 'fill-amber-400 text-amber-500' : 'text-input'} />
                  ))}
                </p>
                <p className="text-caption text-muted-foreground">
                  <span className="sr-only">Rata-rata {formatRating(stat.rating)} dari 5, </span>
                  {stat.count} ulasan
                </p>
              </div>
            </div>
          )}
          {stat.rating === undefined && (
            <p className="mt-2 text-small text-muted-foreground">Belum ada ulasan.</p>
          )}
        </section>
      </div>

      {/* Bilah bawah: harga + pesan */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur lg:sticky lg:top-6 lg:mt-15 lg:bottom-auto lg:z-auto lg:rounded-2xl lg:border lg:bg-card lg:shadow-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:flex-col lg:items-stretch lg:p-5">
          <p className="text-small text-muted-foreground lg:hidden">
            <span className="text-body font-semibold text-ink">{rupiah(mentor.price)}</span> / sesi
          </p>
          {/* Desktop: rincian sesi lengkap */}
          <div className="hidden lg:block">
            <h2 className="text-body font-semibold text-ink">Rincian sesi</h2>
            <p className="mt-3 text-h2 text-ink">
              {rupiah(mentor.price)} <span className="text-small font-normal text-muted-foreground">/ sesi</span>
            </p>
            <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-small">
              <div className="flex justify-between gap-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Clock size={16} aria-hidden /> Durasi
                </dt>
                <dd className="font-medium text-ink">{mentor.durationMin} menit</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Video size={16} aria-hidden /> Format
                </dt>
                <dd className="font-medium text-ink">Google Meet</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <CalendarDays size={16} aria-hidden /> Terdekat
                </dt>
                <dd className="text-right font-medium text-ink">{nextSlot ? formatSlot(nextSlot) : 'Belum ada'}</dd>
              </div>
            </dl>
          </div>
          <Link to={`/mentor/${mentor.id}/pesan`} className={`${buttonClasses('primary', 'lg')} min-w-36 lg:w-full`}>
            Pesan sesi
          </Link>
          <p className="hidden items-center gap-2 text-caption text-muted-foreground lg:flex">
            <Zap size={14} className="shrink-0 text-primary-darker" aria-hidden /> Bayar, sesi langsung terjadwal.
          </p>
        </div>
      </div>
      </div>
    </div>
  )
}
