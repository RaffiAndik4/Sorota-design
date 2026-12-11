import { Search } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { activeCategories } from '../../data/mentors'
import { searchWords, usePrefersReducedMotion, useTypewriter } from '../../hooks/useTypewriter'

// Topik populer = kategori mentor (wireframe). Klik langsung membuka Daftar Mentor yang sudah difilter.
const popular = activeCategories.slice(0, 3)

export default function MentorSearch() {
  const id = useId()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const reduceMotion = usePrefersReducedMotion()

  const typed = useTypewriter(searchWords, query === '' && !reduceMotion)
  const shown = reduceMotion ? searchWords[0] : typed

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/mentor?cari=${encodeURIComponent(q)}` : '/mentor')
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <form
        role="search"
        onSubmit={submit}
        className="flex items-center gap-2 rounded-full border border-border bg-card p-1.5 pl-4 sm:p-2 sm:pl-5 shadow-md transition-[border-color,box-shadow] duration-200 focus-within:border-primary-darker focus-within:shadow-lg"
      >
        <Search strokeWidth={1.75} className="size-[18px] shrink-0 text-muted-foreground sm:size-5" aria-hidden />

        <div className="group relative min-w-0 flex-1">
          <label htmlFor={id} className="sr-only">
            Cari mentor berdasarkan topik atau keahlian
          </label>
          <input
            id={id}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            className="min-h-11 w-full bg-transparent text-body text-ink outline-none"
          />
          {query === '' && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center overflow-hidden whitespace-nowrap text-small text-muted-foreground sm:text-body"
            >
              <span>Cari mentor untuk&nbsp;</span>
              <span className="text-ink">{shown}</span>
              <span className="ml-0.5 h-5 w-px animate-pulse bg-ink group-focus-within:hidden motion-reduce:animate-none" />
            </span>
          )}
        </div>

        {/* Highlight kuning: satu per layar, hanya untuk CTA hero */}
        <button
          type="submit"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-highlight px-4 text-small font-semibold whitespace-nowrap text-ink transition-colors duration-200 hover:bg-highlight-light sm:min-h-12 sm:px-6"
        >
          Cari mentor
        </button>
      </form>

      {/* HP: label di atas, chip kecil di bawah. Desktop: satu baris seperti semula. Selalu rata tengah. */}
      <div className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
        <span className="text-caption text-muted-foreground sm:text-small">
          Pencarian populer<span className="hidden sm:inline">:</span>
        </span>
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
          {popular.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(`/mentor?kebutuhan=${c.id}`)}
              className="inline-flex min-h-8 items-center rounded-full border border-border bg-card px-3 text-caption font-medium text-ink transition-colors duration-200 hover:bg-muted sm:min-h-9"
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
