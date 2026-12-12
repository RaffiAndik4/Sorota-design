import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export type TourStep = { target: string; title: string; body: string }

const seenKey = (id: string) => `sorota.tour.${id}`

/** Pernah dilihat? Disimpan per perangkat supaya tutorial hanya muncul saat kunjungan pertama. */
const seen = (id: string) => {
  try {
    return localStorage.getItem(seenKey(id)) === '1'
  } catch {
    return true
  }
}

/**
 * Tutorial sorot (coach mark): layar digelapkan kecuali elemen yang dituju, dengan gelembung penjelasan di dekatnya.
 * Target dicari lewat atribut data-tour; elemen yang tersembunyi (mis. versi desktop di HP) dilewati.
 */
export default function Coachmark({ id, steps }: { id: string; steps: TourStep[] }) {
  const [i, setI] = useState(() => (seen(id) ? -1 : 0))
  const [rect, setRect] = useState<DOMRect | null>(null)
  const step = i >= 0 ? steps[i] : undefined

  const finish = useCallback(() => {
    try {
      localStorage.setItem(seenKey(id), '1')
    } catch {
      /* abaikan */
    }
    setI(-1)
  }, [id])

  const find = useCallback(() => {
    if (!step) return null
    return [...document.querySelectorAll<HTMLElement>(`[data-tour="${step.target}"]`)].find((el) => el.offsetParent !== null) ?? null
  }, [step])

  // Gulir target ke tengah SEKALI (instan), lalu ukur. Gulir dicegah lewat lapisan (touch-action/wheel), BUKAN overflow:hidden
  // di <html>: di Safari iOS cara itu membuat elemen fixed (navbar) melompat ke tengah layar. Tanpa mengukur ulang saat menggulir,
  // jadi sorotan tidak bergetar/tertinggal.
  useLayoutEffect(() => {
    if (!step) return
    const el = find()
    if (!el) {
      // Target tidak ada (mis. daftar kosong): lompat ke langkah berikutnya
      const t = setTimeout(() => (i + 1 < steps.length ? setI(i + 1) : finish()), 0)
      return () => clearTimeout(t)
    }
    el.scrollIntoView({ block: 'center', behavior: 'auto' })
    let frame = requestAnimationFrame(() => setRect(el.getBoundingClientRect()))
    const onResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setRect(el.getBoundingClientRect()))
    }
    // Tahan gulir selama tutorial (non-passive supaya preventDefault berlaku)
    const block = (e: Event) => e.preventDefault()
    window.addEventListener('wheel', block, { passive: false })
    window.addEventListener('touchmove', block, { passive: false })
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [step, find, i, steps.length, finish])

  useEffect(() => {
    if (!step) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [step, finish])

  if (!step || !rect) return null

  const pad = 8
  const hole = { top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }
  // Gelembung di bawah target bila muat, kalau tidak di atasnya
  const below = hole.top + hole.height + 140 < window.innerHeight
  const last = i === steps.length - 1
  const bubbleLeft = Math.min(Math.max(hole.left + hole.width / 2 - 130, 12), window.innerWidth - 272)

  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="tour-title" className="fixed inset-0 z-[70] touch-none overscroll-none">
      {/* Lubang sorot: bayangan raksasa menggelapkan sekeliling target */}
      <div
        aria-hidden
        className="pointer-events-none absolute rounded-2xl ring-2 ring-primary-light"
        style={{ ...hole, boxShadow: '0 0 0 9999px rgb(15 23 20 / 0.6)' }}
      />
      {/* Klik di luar = lewati */}
      <div className="absolute inset-0" onClick={finish} aria-hidden />

      <div
        className="absolute w-[260px] rounded-xl bg-card p-3 shadow-lg"
        style={{ left: bubbleLeft, top: below ? hole.top + hole.height + 12 : undefined, bottom: below ? undefined : window.innerHeight - hole.top + 12 }}
      >
        <h2 id="tour-title" className="text-small font-semibold text-ink">
          {step.title}
        </h2>
        <p className="mt-0.5 text-caption text-muted-foreground">{step.body}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-caption text-muted-foreground">
            {i + 1}/{steps.length}
          </span>
          <span className="flex items-center gap-1">
          <button type="button" onClick={finish} className="min-h-9 px-2 text-caption font-medium text-muted-foreground hover:text-ink">
            Lewati
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => (last ? finish() : setI(i + 1))}
            className="inline-flex min-h-9 items-center rounded-lg bg-primary-darker px-3 text-caption font-semibold text-white hover:bg-primary-dark"
          >
            {last ? 'Mengerti' : 'Lanjut'}
          </button>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
