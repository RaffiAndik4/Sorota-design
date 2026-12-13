import { LogIn } from 'lucide-react'
import { Link } from 'react-router-dom'
import OrdersList from '../../components/orders/OrdersList'
import { buttonClasses } from '../../components/ui/buttonStyles'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useUser } from '../../lib/authStore'

/** Sesi saya: halaman sendiri (bukan tab di daftar mentor), dibuka dari tab bawah atau navbar. */
export default function SessionsPage() {
  usePageTitle('Sesi saya')
  const user = useUser()
  return (
    <section aria-labelledby="sesi-judul" className="px-4 pt-24 pb-24 sm:px-8 sm:pt-28">
      <div className="mx-auto max-w-6xl">
        <h1 id="sesi-judul" className="text-h2 text-ink">Sesi saya</h1>
        <p className="mt-1 text-small text-muted-foreground">Jadwal, pembayaran, dan ulasan sesimu.</p>
        <div className="mt-5 min-w-0">
          {user ? (
            <OrdersList />
          ) : (
            <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-primary-subtle text-primary-darker">
                <LogIn size={28} strokeWidth={1.75} aria-hidden />
              </div>
              <h2 className="text-h3 text-ink">Masuk untuk melihat sesimu</h2>
              <p className="text-small text-muted-foreground">Semua pesanan dan statusnya tersimpan di akunmu.</p>
              <Link to="/masuk?alasan=sesi&next=%2Fsesi" className={`${buttonClasses('primary', 'md')} mt-2`}>
                Masuk atau daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
