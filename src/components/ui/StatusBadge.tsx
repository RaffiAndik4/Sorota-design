import type { OrderStatus } from '../../lib/ordersStore'
import { Badge } from './Badge'
import { statusMeta } from './statusMeta'

export default function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, tone, Icon } = statusMeta[status]
  return (
    <Badge tone={tone}>
      <Icon size={14} strokeWidth={1.75} aria-hidden />
      {label}
    </Badge>
  )
}
