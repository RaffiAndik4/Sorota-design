import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/**
 * Baris chip satu baris yang bisa digeser (HP: geser jari, desktop: tombol panah kiri/kanan).
 * Tepi memudar sebagai petunjuk masih ada isi, chip terpilih otomatis digulir ke tengah.
 */
export default function ChipScroller({ label, watch, children }: { label: string; watch: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const el = ref.current
    const on = el?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (!el || !on || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2, behavior: reduce() ? 'auto' : 'smooth' })
  }, [watch])

  const nudge = (dir: 1 | -1) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: reduce() ? 'auto' : 'smooth' })
  }

  const fade = `linear-gradient(to right, ${edge.start ? '#000' : 'transparent'}, #000 48px, #000 calc(100% - 48px), ${edge.end ? '#000' : 'transparent'})`
  const arrow = 'absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-ink shadow-sm hover:bg-muted lg:inline-flex'

  return (
    <div className="relative -mx-4 min-w-0 sm:-mx-8 lg:mx-0">
      <div
        ref={ref}
        role="group"
        aria-label={label}
        onScroll={measure}
        className="-my-1 snap-x overflow-x-auto py-1 [scrollbar-width:none] [-webkit-mask-image:var(--fade)] [mask-image:var(--fade)] [&::-webkit-scrollbar]:hidden"
        style={{ '--fade': fade } as CSSProperties}
      >
        {children}
      </div>
      {/* Desktop: tombol panah muncul hanya kalau masih ada isi ke arah itu */}
      {!edge.start && (
        <button type="button" onClick={() => nudge(-1)} aria-label="Geser ke kiri" className={`${arrow} left-0`}>
          <ChevronLeft size={18} aria-hidden />
        </button>
      )}
      {!edge.end && (
        <button type="button" onClick={() => nudge(1)} aria-label="Geser ke kanan" className={`${arrow} right-0`}>
          <ChevronRight size={18} aria-hidden />
        </button>
      )}
    </div>
  )
}
