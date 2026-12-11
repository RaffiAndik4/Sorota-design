import { useState } from 'react'
import { emptyFilter, filterGroups, sortOptions, type MentorFilter, type MentorSort } from '../../lib/mentorFilter'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-10 items-center rounded-full border px-4 text-small font-medium text-ink transition-colors duration-200 ${
        on ? 'border-primary-darker bg-primary-subtle' : 'border-border bg-card hover:bg-muted'
      }`}
    >
      {children}
    </button>
  )
}

/** Satu panel untuk urutan + filter. Tidak ada pilihan "Semua": kosong = bebas, pencet lagi untuk batal pilih. Urutan di atas (mengubah susunan), filter di bawah (menyaring). */
export default function MentorFilterDialog({
  open,
  sort,
  value,
  count,
  onClose,
  onApply,
}: {
  open: boolean
  sort: MentorSort
  value: MentorFilter
  count: (f: MentorFilter) => number
  onClose: () => void
  onApply: (sort: MentorSort, f: MentorFilter) => void
}) {
  const [draftSort, setDraftSort] = useState(sort)
  const [draft, setDraft] = useState(value)
  const n = count(draft)

  return (
    <Modal open={open} onClose={onClose} title="Urutkan & filter">
      <div className="-mx-6 flex max-h-[60dvh] flex-col gap-5 overflow-y-auto px-6">
        <fieldset>
          <legend className="text-small font-semibold text-ink">Urutkan</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {sortOptions.map((o) => (
              <Pill key={o.value} on={draftSort === o.value} onClick={() => setDraftSort(draftSort === o.value ? 'rekomendasi' : o.value)}>
                {o.label}
              </Pill>
            ))}
          </div>
        </fieldset>

        <div className="border-t border-border" aria-hidden />

        {filterGroups.map((g) => (
          <fieldset key={g.key}>
            <legend className="text-small font-semibold text-ink">{g.label}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {g.options.map((o) => (
                <Pill key={o.value} on={draft[g.key] === o.value} onClick={() => setDraft({ ...draft, [g.key]: draft[g.key] === o.value ? 'semua' : o.value })}>
                  {o.label}
                </Pill>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="flex items-center gap-3 border-t border-border pt-4">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="flex-1"
          onClick={() => {
            setDraftSort('rekomendasi')
            setDraft(emptyFilter)
          }}
        >
          Atur ulang
        </Button>
        <Button
          type="button"
          size="lg"
          className="flex-1 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
          disabled={n === 0}
          aria-label={n === 0 ? 'Tampilkan, tidak ada mentor yang cocok' : `Tampilkan ${n} mentor`}
          onClick={() => {
            onApply(draftSort, draft)
            onClose()
          }}
        >
          Tampilkan
        </Button>
      </div>
    </Modal>
  )
}
