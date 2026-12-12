// Logo asli metode bayar (Wikimedia Commons; ShopeePay dari paket brand guideline resminya).
const logos: Record<string, string> = {
  QRIS: '/images/payments/qris.svg',
  BCA: '/images/payments/bca.svg',
  BRI: '/images/payments/bri.svg',
  BNI: '/images/payments/bni.svg',
  Mandiri: '/images/payments/mandiri.svg',
  GoPay: '/images/payments/gopay.svg',
  OVO: '/images/payments/ovo.svg',
  DANA: '/images/payments/dana.svg',
  ShopeePay: '/images/payments/shopeepay.svg',
}

/** Logo dalam kotak ukuran tetap supaya semua metode sejajar dan tidak meluber. */
export default function PayLogo({ method, className = 'h-5 w-12', center = false }: { method: string; className?: string; center?: boolean }) {
  const src = logos[method]
  return (
    <span className={`flex shrink-0 items-center ${center ? 'justify-center' : 'justify-start'} ${className}`}>
      {src ? (
        <img src={src} alt={method} loading="lazy" className={`h-full w-full object-contain mix-blend-multiply ${center ? 'object-center' : 'object-left'}`} />
      ) : (
        // Cadangan bila metode belum punya logo
        <span className="flex flex-col text-[9px] font-extrabold uppercase leading-[1.05] tracking-tight text-[#EE4D2D]">
          <span>Shopee</span>
          <span>Pay</span>
        </span>
      )}
    </span>
  )
}
