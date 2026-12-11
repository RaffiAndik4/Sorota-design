import { ArrowUpRight, BadgeCheck, Calculator, ClipboardList, Megaphone, ShoppingBag, Wallet, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useInView } from '../../hooks/useInView'

type Help = {
  title: string
  body: string
  to: string
  /** Panel teks berwarna di bawah kartu */
  panel: string
  /** Warna panel sebagai nilai CSS (untuk lengkung sambungan tab) */
  folder: string
  accent: string
  /** Visual: foto atau ikon bertumpuk */
  photo?: string
  tiles?: { Icon: LucideIcon; cls: string }[]
}

// Tiga hal umum yang paling sering dibantu mentor Sorota
const helps: Help[] = [
  {
    title: 'Atur keuangan',
    body: 'Pisahkan uang usaha, hitung untung, siap ajukan modal.',
    to: '/mentor?kebutuhan=keuangan',
    panel: 'bg-blue-50',
    folder: 'var(--color-blue-50)',
    accent: 'text-blue-700',
    tiles: [
      { Icon: Wallet, cls: 'bg-blue-600 text-white -rotate-6' },
      { Icon: Calculator, cls: 'bg-white text-blue-700 rotate-6 translate-y-4' },
    ],
  },
  {
    title: 'Naikkan penjualan',
    body: 'Promosi, konten, dan marketplace yang tepat sasaran.',
    to: '/mentor?kebutuhan=pemasaran',
    panel: 'bg-amber-50',
    folder: 'var(--color-amber-50)',
    accent: 'text-amber-700',
    photo: '/images/mentors/mentor-02.jpg',
  },
  {
    title: 'Rapikan usaha',
    body: 'SOP, stok, sampai izin usaha beres tanpa bingung.',
    to: '/mentor?kebutuhan=operasional',
    panel: 'bg-violet-50',
    folder: 'var(--color-violet-50)',
    accent: 'text-violet-700',
    tiles: [
      { Icon: ClipboardList, cls: 'bg-violet-600 text-white rotate-6' },
      { Icon: BadgeCheck, cls: 'bg-white text-violet-700 -rotate-6 translate-y-4' },
    ],
  },
]

/** Apa yang kami bantu: 3 kartu bergaya "step card" (label kecil, visual di atas, panel teks berwarna di bawah). */
export default function ServicesSection() {
  const [ref, inView] = useInView<HTMLDivElement>(0.15)

  return (
    <section aria-labelledby="bantu-title" className="px-4 py-20 sm:px-8 lg:py-28">
      <div ref={ref} className="mx-auto max-w-5xl">
        <h2
          id="bantu-title"
          className={`text-center text-section text-balance text-ink transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
        >
          Apa yang bisa dibantu mentor?
        </h2>
        <p className="mt-3 text-center text-body text-muted-foreground">Tiga hal yang paling sering dibereskan UMKM bareng mentor.</p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-3 lg:mt-14 lg:gap-6">
          {helps.map((h, i) => (
            <li
              key={h.title}
              className={`transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${inView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
              style={{ transitionDelay: inView ? `${150 + i * 100}ms` : '0ms' }}
            >
              <Link
                to={h.to}
                className="group flex h-full flex-col rounded-3xl border border-border bg-card p-3 shadow-sm transition-shadow duration-200 hover:shadow-lg"
              >

                {/* Visual */}
                <span aria-hidden className="relative flex h-40 items-center justify-center lg:h-48">
                  {h.photo ? (
                    <span className="relative">
                      <img src={h.photo} alt="" loading="lazy" className="h-28 w-40 rotate-2 rounded-2xl object-cover shadow-md lg:h-32 lg:w-48" />
                      <span className="absolute -top-2 -left-3 flex size-9 items-center justify-center rounded-full bg-amber-500 text-white shadow-md">
                        <Megaphone size={18} />
                      </span>
                      <span className="absolute -right-3 -bottom-2 flex size-9 items-center justify-center rounded-full bg-white text-amber-700 shadow-md">
                        <ShoppingBag size={18} />
                      </span>
                    </span>
                  ) : (
                    <span className="flex -space-x-3">
                      {h.tiles!.map(({ Icon, cls }, k) => (
                        <span key={k} className={`flex size-20 items-center justify-center rounded-2xl shadow-md transition-transform duration-300 group-hover:-translate-y-1 lg:size-24 ${cls}`}>
                          <Icon size={36} strokeWidth={1.75} />
                        </span>
                      ))}
                    </span>
                  )}
                </span>

                {/* Panel teks berbentuk map/folder: tab di kiri atas menyatu dengan badan panel */}
                <span className="relative mt-auto block pt-5">
                  <span aria-hidden className={`absolute top-0 h-6 w-[46%] rounded-t-2xl ${h.panel} left-0`} />
                  {/* Lengkung kecil di sambungan tab supaya mulus seperti map */}
                  <span
                    aria-hidden
                    className="absolute top-1 left-[46%] size-4 rounded-bl-2xl"
                    style={{ boxShadow: '-6px 6px 0 0 var(--folder)', ['--folder' as string]: h.folder }}
                  />
                  <span className={`relative block rounded-2xl p-4 ${h.panel} rounded-tl-none`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className={`text-h3 ${h.accent}`}>{h.title}</span>
                      <ArrowUpRight size={20} className={`shrink-0 ${h.accent} transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5`} aria-hidden />
                    </span>
                    <span className="mt-2 block border-t border-ink/10 pt-2 text-small text-ink/75">{h.body}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
