import { useEffect, useRef } from 'react'

/**
 * Cahaya hijau lembut yang mengikuti mouse di seluruh halaman.
 * Hanya untuk perangkat dengan mouse dan bila pengguna tidak meminta gerak dikurangi.
 * Lapisan di atas konten tapi tembus klik; mix-blend-multiply supaya teks tetap terbaca.
 */
export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!el || !fine || reduce) return
    let frame = 0
    let x = 0
    let y = 0
    const paint = () => {
      frame = 0
      el.style.setProperty('--gx', `${x}px`)
      el.style.setProperty('--gy', `${y}px`)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x = e.clientX
      y = e.clientY
      el.style.opacity = '1'
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const leave = () => (el.style.opacity = '0')
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 opacity-0 mix-blend-multiply transition-opacity duration-500"
      style={{
        background:
          // Banyak titik warna yang turun bertahap = pudar halus tanpa tepi
          'radial-gradient(160px circle at var(--gx, -999px) var(--gy, -999px), color-mix(in srgb, var(--primary-light) 20%, transparent) 0%, color-mix(in srgb, var(--primary-light) 14%, transparent) 25%, color-mix(in srgb, var(--primary-light) 7%, transparent) 50%, color-mix(in srgb, var(--primary-light) 2%, transparent) 75%, transparent 100%)',
      }}
    />
  )
}
