import { Building2, Clock, Info, Wallet } from 'lucide-react'
import { useState } from 'react'
import { getMentor } from '../../data/mentors'
import { usePageTitle } from '../../hooks/usePageTitle'
import { rupiah } from '../../lib/format'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'
import { useAllOrders } from '../../lib/ordersStore'

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const monthFmt = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })

/**
 * Pendapatan mentor = biaya sesi (biaya layanan milik Sorota tidak dihitung).
 * Dana sesi terkonfirmasi ditahan, lalu dicairkan setelah sesi ditandai selesai.
 */
export default function MentorEarningsPage() {
  const mentor = getMentor(DEMO_MENTOR_ID)!
  const orders = useAllOrders()
    .filter((o) => o.mentorId === mentor.id && (o.status === 'dikonfirmasi' || o.status === 'selesai'))
    .sort((a, b) => b.slot.localeCompare(a.slot))
  const [now] = useState(() => new Date())
  usePageTitle('Pendapatan')

  const sameMonth = (iso: string) => {
    const d = new Date(iso)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }
  const month = orders.filter((o) => sameMonth(o.slot)).reduce((s, o) => s + o.price, 0)
  const paid = orders.filter((o) => o.status === 'selesai').reduce((s, o) => s + o.price, 0)
  const held = orders.filter((o) => o.status === 'dikonfirmasi').reduce((s, o) => s + o.price, 0)

  const cards = [
    { label: `Bulan ini (${monthFmt.format(now)})`, value: rupiah(month), Icon: Wallet },
    { label: 'Sudah dicairkan', value: rupiah(paid), Icon: Building2 },
    { label: 'Ditahan sampai sesi selesai', value: rupiah(held), Icon: Clock },
  ]

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <h1 className="text-h2 text-ink">Pendapatan</h1>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map(({ label, value, Icon }) => (
          <li key={label} className="rounded-2xl border border-border bg-card p-4">
            <Icon size={20} className="text-primary-darker" aria-hidden />
            <p className="mt-2 text-caption text-muted-foreground">{label}</p>
            <p className="text-h3 text-ink tabular-nums">{value}</p>
          </li>
        ))}
      </ul>

      {/* Rekening tujuan (contoh, bukan data asli) */}
      <section aria-labelledby="rekening" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-subtle text-primary-darker">
          <Building2 size={20} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="rekening" className="text-caption text-muted-foreground">
            Rekening pencairan
          </h2>
          <p className="text-small font-semibold text-ink">Bank contoh · •••• 0000</p>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-1 text-caption text-muted-foreground">Contoh</span>
      </section>

      <section aria-labelledby="riwayat" className="rounded-2xl border border-border bg-card">
        <h2 id="riwayat" className="border-b border-border p-4 text-body font-semibold text-ink">
          Riwayat
        </h2>
        {orders.length ? (
          <ul className="divide-y divide-border">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-small font-semibold text-ink">{o.business || o.name}</p>
                  <p className="text-caption text-muted-foreground">
                    {dateFmt.format(new Date(o.slot))} · {o.id}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-small font-semibold text-ink tabular-nums">{rupiah(o.price)}</p>
                  <p className={`text-caption ${o.status === 'selesai' ? 'text-primary-darker' : 'text-muted-foreground'}`}>{o.status === 'selesai' ? 'Dicairkan' : 'Ditahan'}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-8 text-center text-small text-muted-foreground">Belum ada pendapatan.</p>
        )}
      </section>

      <p className="flex items-start gap-2 px-1 text-caption text-muted-foreground">
        <Info size={14} className="mt-px shrink-0" aria-hidden />
        Pendapatan = biaya sesi. Biaya layanan dibayar pengguna ke Sorota dan tidak memotong pendapatanmu.
      </p>
    </div>
  )
}
