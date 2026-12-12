import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { updateOrder } from '../../lib/ordersStore'
import { useGuardValue } from '../../lib/leaveGuard'
import Button from '../ui/Button'
import Modal from '../ui/Modal'

const red = 'border-transparent! bg-red-600! text-white! hover:bg-red-700!'

/**
 * Saat pengguna masih mengisi form atau belum bayar, pencet menu di navbar (beranda, mentor, akun, dst.)
 * memunculkan pengingat dulu, supaya tidak kehilangan jadwal tanpa sadar.
 */
export default function LeaveGuard() {
  const guard = useGuardValue()
  const navigate = useNavigate()
  const [target, setTarget] = useState<string | null>(null)

  useEffect(() => {
    if (!guard) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as Element).closest?.('header a[href]') as HTMLAnchorElement | null
      if (!a || a.origin !== location.origin) return
      const to = a.pathname + a.search + a.hash
      if (to === location.pathname + location.search) return
      e.preventDefault() // Link tidak pindah; onClick-nya tetap jalan (menu HP tertutup)
      setTarget(to)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [guard])

  const close = () => setTarget(null)
  const go = (to: string) => {
    setTarget(null)
    if (to !== location.pathname) navigate(to)
  }
  const open = Boolean(guard && target)

  if (guard?.kind === 'unpaid')
    return (
      <Modal open={open} onClose={close} title="Pesananmu belum dibayar">
        <p className="text-small text-muted-foreground">Jadwalmu belum terkunci. Bayar sekarang supaya tidak diambil orang lain.</p>
        <div className="flex flex-col gap-2">
          <Button type="button" size="lg" onClick={() => go(guard.payTo)}>
            Selesaikan pembayaran
          </Button>
          <Button
            type="button"
            size="lg"
            variant="secondary"
            className={red}
            onClick={() => {
              updateOrder(guard.orderId, { status: 'dibatalkan', cancelReason: 'pengguna' })
              go('/mentor')
            }}
          >
            Batalkan & ganti mentor
          </Button>
        </div>
      </Modal>
    )

  return (
    <Modal open={open} onClose={close} title="Pesananmu belum selesai">
      <p className="text-small text-muted-foreground">Isianmu tersimpan, tapi jadwal belum dipesan. Lanjutkan sekarang supaya jadwalnya tidak diambil orang lain.</p>
      <div className="flex flex-col gap-2">
        <Button type="button" size="lg" onClick={close}>
          Lanjutkan pesanan
        </Button>
        <Button type="button" size="lg" variant="secondary" className={red} onClick={() => target && go(target)}>
          Keluar dulu
        </Button>
      </div>
    </Modal>
  )
}
