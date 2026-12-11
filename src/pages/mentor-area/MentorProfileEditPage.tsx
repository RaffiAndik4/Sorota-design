import { Check, ExternalLink, Plus, Star, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import Field from '../../components/ui/Field'
import { getMentor } from '../../data/mentors'
import { useReviewStats } from '../../data/reviews'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatRating, rupiah } from '../../lib/format'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'
import { saveProfile, useProfilePatch } from '../../lib/mentorStore'
import { fieldStatus } from '../../lib/validate'

type Draft = { headline: string; summary: string; topics: string[]; price: string }

/** Ubah profil publik. Perubahan langsung tampil di halaman profil yang dilihat pengguna. */
export default function MentorProfileEditPage() {
  useProfilePatch(DEMO_MENTOR_ID) // render ulang setelah disimpan
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const stat = useReviewStats()(mentor.id)
  const initial: Draft = { headline: mentor.headline, summary: mentor.summary, topics: mentor.topics, price: String(mentor.price) }
  const [draft, setDraft] = useState<Draft>(initial)
  const [topic, setTopic] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  usePageTitle('Profil')

  const price = Number(draft.price.replace(/\D/g, ''))
  const priceOk = price >= 10000
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)
  const valid = draft.headline.trim().length > 0 && draft.summary.trim().length > 0 && draft.topics.length > 0 && priceOk

  const set = (k: 'headline' | 'summary' | 'price') => (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [k]: e.target.value }))
  const addTopic = () => {
    const t = topic.trim()
    if (!t || draft.topics.some((x) => x.toLowerCase() === t.toLowerCase())) return
    setDraft((d) => ({ ...d, topics: [...d.topics, t] }))
    setTopic('')
  }
  const save = () => {
    saveProfile(mentor.id, { headline: draft.headline.trim(), summary: draft.summary.trim(), topics: draft.topics, price })
    setDraft((d) => ({ ...d, price: String(price) }))
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2 text-ink">Profil</h1>
        <Link to={`/mentor/${mentor.id}`} target="_blank" className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-primary-darker">
          Lihat profil publik <ExternalLink size={16} aria-hidden />
        </Link>
      </div>

      {/* Identitas (tidak diubah di prototipe) */}
      <section aria-label="Identitas" className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        <Avatar name={mentor.name} size={64} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
        <div className="min-w-0 flex-1">
          <p className="text-body font-semibold text-ink">{mentor.name}</p>
          {stat.rating !== undefined && (
            <Link to={`/mentor/${mentor.id}/ulasan`} target="_blank" className="mt-0.5 inline-flex items-center gap-1 text-small text-muted-foreground hover:underline">
              <Star size={14} className="fill-amber-400 text-amber-500" aria-hidden />
              {formatRating(stat.rating)} · {stat.count} ulasan
            </Link>
          )}
        </div>
      </section>

      <section aria-label="Data profil" className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <Field label="Headline" helper="Satu kalimat keahlian utamamu." value={draft.headline} onChange={set('headline')} maxLength={120} status={fieldStatus(draft.headline, true)} />
        <Field label="Tentang kamu" multiline helper="Ceritakan pengalaman dan cara kamu membantu UMKM." value={draft.summary} onChange={set('summary')} status={fieldStatus(draft.summary, true)} />

        <div className="flex flex-col gap-1.5">
          <span className="text-small font-medium text-ink">Keahlian</span>
          <ul className="flex flex-wrap gap-2">
            {draft.topics.map((t) => (
              <li key={t} className="inline-flex items-center gap-1 rounded-full border border-border py-1 pr-1 pl-3 text-small text-ink">
                {t}
                <button type="button" aria-label={`Hapus ${t}`} onClick={() => setDraft((d) => ({ ...d, topics: d.topics.filter((x) => x !== t) }))} className="inline-flex size-8 items-center justify-center rounded-full hover:bg-muted">
                  <X size={14} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex gap-2">
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addTopic()
                }
              }}
              placeholder="Tambah keahlian, mis. Pembukuan"
              aria-label="Tambah keahlian"
              className="min-h-11 flex-1 rounded-lg border border-input bg-card px-3 text-small text-ink placeholder:text-muted-foreground"
            />
            <Button type="button" variant="secondary" size="md" disabled={!topic.trim()} onClick={addTopic} icon={<Plus size={16} aria-hidden />}>
              Tambah
            </Button>
          </div>
        </div>

        <Field
          label="Biaya per sesi (Rp)"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          value={draft.price}
          onChange={set('price')}
          helper={priceOk ? `Tampil ke pengguna sebagai ${rupiah(price)} / ${mentor.durationMin} menit.` : 'Minimal Rp10.000.'}
          status={draft.price ? (priceOk ? 'ok' : 'bad') : undefined}
        />
      </section>

      <div className="sticky bottom-20 z-20 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-md backdrop-blur lg:bottom-4">
        <p className="text-small text-muted-foreground" aria-live="polite">
          {justSaved ? (
            <span className="inline-flex items-center gap-1 font-medium text-primary-darker">
              <Check size={16} aria-hidden /> Tersimpan
            </span>
          ) : dirty ? (
            'Ada perubahan belum disimpan'
          ) : (
            'Semua perubahan tersimpan'
          )}
        </p>
        <div className="flex gap-2">
          {dirty && (
            <Button type="button" variant="secondary" size="md" onClick={() => setDraft(initial)}>
              Batal
            </Button>
          )}
          <Button type="button" size="md" disabled={!dirty || !valid} onClick={save} className="disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100">
            Simpan
          </Button>
        </div>
      </div>
    </div>
  )
}
