import { Compass, ListChecks, PiggyBank, TrendingUp, type LucideIcon } from 'lucide-react'
import { useInView } from '../../hooks/useInView'

type Benefit = { title: string; body: string; Icon: LucideIcon; tone: string; icon: string }

// Empat manfaat mentoring untuk ke depannya: 2 di kiri HP, 2 di kanan (desktop)
const benefits: Benefit[] = [
  { title: 'Keputusan lebih yakin', body: 'Tahu langkah yang tepat, tidak lagi coba-coba', Icon: Compass, tone: 'bg-amber-100', icon: 'bg-amber-200 text-amber-800' },
  { title: 'Hemat waktu & biaya', body: 'Hindari kesalahan yang sudah dialami orang lain', Icon: PiggyBank, tone: 'bg-primary-lighter', icon: 'bg-primary-light text-primary-darker' },
  { title: 'Rencana siap dijalankan', body: 'Pulang sesi bawa langkah konkret untuk minggu ini', Icon: ListChecks, tone: 'bg-lime-100', icon: 'bg-lime-200 text-lime-800' },
  { title: 'Usaha tumbuh stabil', body: 'Omzet dan pelanggan naik pelan tapi pasti', Icon: TrendingUp, tone: 'bg-sky-100', icon: 'bg-sky-200 text-sky-800' },
]

// Kiri atas, kiri bawah, kanan atas, kanan bawah: menimpa ±40px ke badan HP
const pos = ['top-[24%] right-[85%]', 'top-[52%] right-[78%]', 'top-[34%] left-[85%]', 'top-[62%] left-[78%]']

function Card({ b, show, delay, className = '' }: { b: Benefit; show: boolean; delay: number; className?: string }) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl p-4 shadow-sm transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${className} ${b.tone} ${show ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
      style={{ transitionDelay: show ? `${delay}ms` : '0ms' }}
    >
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${b.icon}`}>
        <b.Icon size={20} strokeWidth={1.75} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-small font-semibold text-ink">{b.title}</span>
        <span className="mt-0.5 block text-caption text-ink/70">{b.body}</span>
      </span>
    </li>
  )
}

/** Manfaat mentoring: judul di tengah, HP di tengah, kartu manfaat mengapit di kiri-kanan (HP: kartu 2x2 di bawah HP). */
export default function BenefitsSection() {
  const [ref, inView] = useInView<HTMLDivElement>(0.2)

  return (
    <section aria-labelledby="manfaat-title" className="overflow-x-clip px-4 py-20 sm:px-8 lg:py-28">
      <div ref={ref} className="mx-auto max-w-6xl">
        <h2
          id="manfaat-title"
          className={`text-center text-section text-balance text-ink transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
        >
          Manfaat mentoring untuk usahamu
        </h2>
        <p className={`mt-3 text-center text-body text-muted-foreground transition-opacity duration-700 motion-reduce:transition-none ${inView ? 'opacity-100' : 'opacity-0'}`}>Bukan cuma ngobrol, ada hasil yang bisa kamu rasakan.</p>

        {/* Desktop: kartu menempel & sedikit menimpa sisi HP, posisi selang-seling seperti referensi */}
        <div className="relative mx-auto mt-12 w-[220px] sm:w-[260px] lg:mt-16 lg:w-[300px]">
          <div aria-hidden className="absolute inset-x-[8%] inset-y-[5%] -z-10 translate-y-6 rounded-[3rem] bg-ink/30 blur-2xl" />
          <img
            src="/images/phone-call.webp"
            alt="Sesi mentoring 1-on-1 lewat video call di HP"
            width={844}
            height={1500}
            loading="lazy"
            decoding="async"
            className={`relative h-auto w-full transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${inView ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}
            style={{ transitionDelay: inView ? '150ms' : '0ms' }}
          />
          <ul className="hidden lg:block">
            {benefits.map((b, i) => (
              <Card key={b.title} b={b} show={inView} delay={300 + i * 100} className={`absolute z-10 w-64 ${pos[i]}`} />
            ))}
          </ul>
        </div>

        {/* HP & tablet: 4 kartu di bawah HP */}
        <ul className="mx-auto mt-8 grid max-w-xl gap-3 sm:grid-cols-2 lg:hidden">
          {benefits.map((b, i) => (
            <Card key={b.title} b={b} show={inView} delay={250 + i * 80} />
          ))}
        </ul>
      </div>
    </section>
  )
}
