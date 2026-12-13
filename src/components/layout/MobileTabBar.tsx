import { CalendarDays, Compass, UserRound, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useUser } from '../../lib/authStore'
import { useOrders } from '../../lib/ordersStore'
import { hasOwnBottomBar, showsTabBar, useIsActive } from '../../lib/navActive'

/**
 * Tab bawah (HP): 3 menu utama selalu terlihat dan terjangkau jempol.
 * Menu sekunder (Tentang, Bantuan) tetap di burger di atas.
 */
export default function MobileTabBar() {
  const { pathname } = useLocation()
  const isActive = useIsActive()
  const user = useUser()
  // Penanda di "Sesi saya": tagihan yang belum dibayar
  const unpaid = useOrders(user?.email).filter((o) => o.status === 'belum_dibayar').length
  // Landing & halaman info pakai navbar biasa; tab bawah hanya di area eksplor → sesi → akun
  if (!showsTabBar(pathname) || hasOwnBottomBar(pathname)) return null

  const tabs: { to: string; label: string; Icon: LucideIcon; active: boolean; badge?: number }[] = [
    { to: '/mentor', label: 'Eksplor', Icon: Compass, active: isActive('/mentor') },
    { to: '/sesi', label: 'Sesi saya', Icon: CalendarDays, active: isActive('/sesi'), badge: unpaid },
    { to: user ? '/akun' : '/masuk', label: user ? 'Akun' : 'Masuk', Icon: UserRound, active: pathname === '/akun' || pathname === '/masuk' },
  ]

  return (
    <>
      {/* Ruang kosong supaya isi paling bawah tidak tertutup tab bar */}
      <div aria-hidden className="h-[calc(4rem+env(safe-area-inset-bottom))] lg:hidden" />
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {tabs.map(({ to, label, Icon, active, badge }) => (
          <Link
            key={label}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${active ? 'text-primary-darker' : 'text-muted-foreground hover:text-ink'}`}
          >
            <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? 'bg-primary-subtle' : ''}`}>
              <Icon size={20} strokeWidth={active ? 2.25 : 1.75} aria-hidden />
            </span>
            {label}
            {!!badge && (
              <span className="absolute top-1.5 left-1/2 ml-2 flex min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] leading-4 font-semibold text-white">
                <span className="sr-only">, </span>
                {badge}
                <span className="sr-only"> belum dibayar</span>
              </span>
            )}
          </Link>
        ))}
      </nav>
    </>
  )
}
