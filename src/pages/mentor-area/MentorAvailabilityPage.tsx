import { CalendarOff, Check, CopyPlus, Plus, X } from 'lucide-react'
import { useState } from 'react'
import Button from '../../components/ui/Button'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'
import { HOUR_OPTIONS, dateKey, saveAvailability, useAvailability, type Availability } from '../../lib/mentorStore'

// Senin dulu, seperti kalender Indonesia
const days = [
  { d: 1, label: 'Senin' },
  { d: 2, label: 'Selasa' },
  { d: 3, label: 'Rabu' },
  { d: 4, label: 'Kamis' },
  { d: 5, label: 'Jumat' },
  { d: 6, label: 'Sabtu' },
  { d: 0, label: 'Minggu' },
]
const notices = [1, 3, 12, 24]
const offFmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })

/** Pola Calendly/Cal.com: jam mingguan berulang + tanggal libur + batas pemesanan. Disimpan sekaligus. */
export default function MentorAvailabilityPage() {
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const saved = useAvailability(mentor.id, mentor.index)
  const [draft, setDraft] = useState<Availability>(saved)
  const [offInput, setOffInput] = useState('')
  const [justSaved, setJustSaved] = useState(false)
  usePageTitle('Ketersediaan')

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const total = Object.values(draft.weekly).reduce((s, t) => s + t.length, 0)

  const toggleHour = (d: number, h: string) =>
    setDraft((a) => {
      const cur = a.weekly[d] ?? []
      return { ...a, weekly: { ...a.weekly, [d]: cur.includes(h) ? cur.filter((x) => x !== h) : [...cur, h].sort() } }
    })
  const toggleDay = (d: number) => setDraft((a) => ({ ...a, weekly: { ...a.weekly, [d]: (a.weekly[d] ?? []).length ? [] : ['09:00', '10:00', '13:00', '14:00'] } }))
  const copyToWeekdays = (d: number) =>
    setDraft((a) => ({ ...a, weekly: { ...a.weekly, ...Object.fromEntries([1, 2, 3, 4, 5].map((x) => [x, [...(a.weekly[d] ?? [])]])) } }))

  const [today] = useState(() => dateKey(new Date()))
  const addOff = () => {
    if (!offInput || draft.off.includes(offInput)) return
    setDraft((a) => ({ ...a, off: [...a.off, offInput].sort() }))
    setOffInput('')
  }

  const save = () => {
    saveAvailability(mentor.id, draft)
    setJustSaved(true)
    setTimeout(() => setJustSaved(false), 2000)
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div>
        <h1 className="text-h2 text-ink">Ketersediaan</h1>
        <p className="mt-1 text-small text-muted-foreground">Jam yang kamu buka langsung bisa dipesan. Sesi {mentor.durationMin} menit.</p>
      </div>

      {/* Jam mingguan */}
      <section aria-labelledby="mingguan" className="rounded-2xl border border-border bg-card">
        <div className="flex items-center justify-between gap-3 border-b border-border p-4">
          <h2 id="mingguan" className="text-body font-semibold text-ink">
            Jam mingguan
          </h2>
          <span className="text-caption text-muted-foreground">{total} jam per minggu</span>
        </div>
        <ul className="divide-y divide-border">
          {days.map(({ d, label }) => {
            const hours = draft.weekly[d] ?? []
            const on = hours.length > 0
            return (
              <li key={d} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                <div className="flex items-center justify-between gap-3 sm:w-36 sm:shrink-0 sm:pt-2.5">
                  <label className="flex cursor-pointer items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={`${label} ${on ? 'buka' : 'libur'}`}
                      onClick={() => toggleDay(d)}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? 'bg-primary-darker' : 'bg-input'}`}
                    >
                      <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${on ? 'left-[22px]' : 'left-0.5'}`} />
                    </button>
                    <span className={`text-small font-semibold ${on ? 'text-ink' : 'text-muted-foreground'}`}>{label}</span>
                  </label>
                  {on && (
                    <button type="button" onClick={() => copyToWeekdays(d)} title="Salin ke Senin–Jumat" aria-label={`Salin jam ${label} ke Senin sampai Jumat`} className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted sm:hidden">
                      <CopyPlus size={18} aria-hidden />
                    </button>
                  )}
                </div>
                {on ? (
                  <div className="flex flex-1 items-start gap-2">
                    <div role="group" aria-label={`Jam ${label}`} className="grid flex-1 grid-cols-4 gap-2 sm:grid-cols-5">
                      {HOUR_OPTIONS.map((h) => {
                        const picked = hours.includes(h)
                        return (
                          <button
                            key={h}
                            type="button"
                            aria-pressed={picked}
                            onClick={() => toggleHour(d, h)}
                            className={`min-h-11 rounded-lg border text-small tabular-nums transition-colors ${picked ? 'border-primary-darker bg-primary-subtle font-semibold text-primary-darker' : 'border-border text-muted-foreground hover:bg-muted'}`}
                          >
                            {h.replace(':', '.')}
                          </button>
                        )
                      })}
                    </div>
                    <button type="button" onClick={() => copyToWeekdays(d)} title="Salin ke Senin–Jumat" aria-label={`Salin jam ${label} ke Senin sampai Jumat`} className="hidden size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted sm:inline-flex">
                      <CopyPlus size={18} aria-hidden />
                    </button>
                  </div>
                ) : (
                  <p className="text-small text-muted-foreground sm:pt-2.5">Libur</p>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      {/* Tanggal libur */}
      <section aria-labelledby="libur" className="rounded-2xl border border-border bg-card p-4">
        <h2 id="libur" className="text-body font-semibold text-ink">
          Tanggal libur
        </h2>
        <p className="mt-1 text-caption text-muted-foreground">Tanggal ini tertutup walau jam mingguannya buka.</p>
        <div className="mt-3 flex gap-2">
          <input type="date" min={today} value={offInput} onChange={(e) => setOffInput(e.target.value)} aria-label="Pilih tanggal libur" className="min-h-11 flex-1 rounded-lg border border-input bg-card px-3 text-small text-ink" />
          <Button type="button" variant="secondary" size="md" disabled={!offInput} onClick={addOff} icon={<Plus size={16} aria-hidden />}>
            Tambah
          </Button>
        </div>
        {draft.off.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {draft.off.map((k) => (
              <li key={k} className="inline-flex items-center gap-1 rounded-full bg-muted py-1 pr-1 pl-3 text-small text-ink">
                <CalendarOff size={14} className="text-muted-foreground" aria-hidden />
                {offFmt.format(new Date(`${k}T00:00`))}
                <button type="button" aria-label="Hapus tanggal libur" onClick={() => setDraft((a) => ({ ...a, off: a.off.filter((x) => x !== k) }))} className="inline-flex size-8 items-center justify-center rounded-full hover:bg-card">
                  <X size={14} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Batas pemesanan */}
      <section aria-labelledby="batas" className="rounded-2xl border border-border bg-card p-4">
        <h2 id="batas" className="text-body font-semibold text-ink">
          Batas pemesanan
        </h2>
        <p className="mt-1 text-caption text-muted-foreground">Pengguna bisa memesan paling lambat sebelum sesi dimulai.</p>
        <div role="radiogroup" aria-label="Batas pemesanan" className="mt-3 grid grid-cols-4 gap-2">
          {notices.map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={draft.noticeHours === n}
              onClick={() => setDraft((a) => ({ ...a, noticeHours: n }))}
              className={`min-h-11 rounded-lg border text-small transition-colors ${draft.noticeHours === n ? 'border-primary-darker bg-primary-subtle font-semibold text-primary-darker' : 'border-border text-ink hover:bg-muted'}`}
            >
              {n} jam
            </button>
          ))}
        </div>
      </section>

      {/* Simpan: menempel di bawah, aktif hanya bila ada perubahan */}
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
            <Button type="button" variant="secondary" size="md" onClick={() => setDraft(saved)}>
              Batal
            </Button>
          )}
          <Button type="button" size="md" disabled={!dirty} onClick={save} className="disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100">
            Simpan
          </Button>
        </div>
      </div>
    </div>
  )
}
