import { Ban, CheckCircle2, CircleCheckBig, CreditCard, Hourglass, type LucideIcon } from 'lucide-react'
import type { OrderStatus } from '../../lib/ordersStore'
import type { BadgeTone } from './Badge'

// Status selalu ditandai ikon + teks (tidak hanya warna).
export const statusMeta: Record<OrderStatus, { label: string; short: string; tone: BadgeTone; Icon: LucideIcon }> = {
  belum_dibayar: { label: 'Belum dibayar', short: 'Belum dibayar', tone: 'amber', Icon: CreditCard },
  menunggu: { label: 'Menunggu mentor', short: 'Menunggu mentor', tone: 'amber', Icon: Hourglass },
  dikonfirmasi: { label: 'Terkonfirmasi', short: 'Terkonfirmasi', tone: 'success', Icon: CheckCircle2 },
  selesai: { label: 'Selesai', short: 'Selesai', tone: 'neutral', Icon: CircleCheckBig },
  dibatalkan: { label: 'Dibatalkan', short: 'Dibatalkan', tone: 'neutral', Icon: Ban },
}
