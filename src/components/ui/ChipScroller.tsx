import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'

/**
 * Baris chip satu baris yang bisa digeser (HP: geser jari, desktop: tombol panah kiri/kanan).
 * Tepi memudar sebagai petunjuk masih ada isi, chip terpilih otomatis digulir ke tengah.
 */
export default function ChipScroller({ label, watch, children }: { label: string; watch: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })
  // Indikator geser (HP): lebar = bagian yang terlihat, posisi = seberapa jauh sudah digeser
  const [bar, setBar] = useState({ size: 1, pos: 0 })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
    const max = el.scrollWidth - el.clientWidth
    setBar({ size: el.clientWidth / el.scrollWidth, pos: max > 0 ? el.scrollLeft / max : 0 })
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

  // Desktop: tarik pakai mouse untuk menggeser; klik setelah menarik tidak dihitung sebagai pilih chip
  const drag = useRef({ x: 0, left: 0, moved: false, down: false })
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false, down: true }
  }
  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current
    if (!d.down || !ref.current) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    if (d.moved) ref.current.scrollLeft = d.left - dx
  }
  const endDrag = () => {
    drag.current.down = false
  }
  const onClickCapture = (e: ReactMouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }

  // Roda mouse naik/turun ikut menggeser ke samping (hanya kalau baris memang bisa digeser)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return
      const atEnd = e.deltaY > 0 ? el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 : el.scrollLeft <= 0
      if (atEnd) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const fade = `linear-gradient(to right, ${edge.start ? '#000' : 'transparent'}, #000 48px, #000 calc(100% - 48px), ${edge.end ? '#000' : 'transparent'})`
  const arrow = 'absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card text-ink shadow-sm hover:bg-muted lg:inline-flex'

  return (
    <div className="relative min-w-0">
      <div
        ref={ref}
        role="group"
        aria-label={label}
        onScroll={measure}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className="-my-1 snap-x overflow-x-auto select-none lg:cursor-grab lg:active:cursor-grabbing py-1 [scrollbar-width:none] [-webkit-mask-image:var(--fade)] [mask-image:var(--fade)] [&::-webkit-scrollbar]:hidden"
        style={{ '--fade': fade } as CSSProperties}
      >
        {children}
      </div>
      {/* HP: garis indikator seperti slider, tanda baris ini bisa digeser */}
      {bar.size < 0.99 && (
        <div aria-hidden className="mx-auto mt-2.5 h-1 w-16 overflow-hidden rounded-full bg-border lg:hidden">
          <div
            className="h-full rounded-full bg-primary-darker"
            style={{ width: `${bar.size * 100}%`, transform: `translateX(${(bar.pos * (1 - bar.size)) / bar.size * 100}%)` }}
          />
        </div>
      )}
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
