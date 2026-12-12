import { useEffect } from 'react'

/** Layar penuh singkat "Pembayaran berhasil": lingkaran hijau + centang yang tergambar, lalu hilang sendiri. */
export default function PaymentSuccess({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2200)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div
      role="status"
      aria-live="assertive"
      onClick={onDone}
      className="pay-success fixed inset-0 z-[60] flex flex-col items-center justify-center gap-5 bg-card/95 px-6 text-center backdrop-blur-sm"
    >
      <svg viewBox="0 0 96 96" className="size-24" aria-hidden>
        <circle className="pay-success-ring" cx="48" cy="48" r="44" fill="var(--primary-darker)" />
        <path className="pay-success-check" d="M30 49 l12 12 l24 -26" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="pay-success-text">
        <p className="text-h3 text-ink">Pembayaran berhasil</p>
        <p className="mt-1 text-small text-muted-foreground">Sesimu sudah terjadwal.</p>
      </div>
    </div>
  )
}
