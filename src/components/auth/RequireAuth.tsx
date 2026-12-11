import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useUser } from '../../lib/authStore'

/** Arahkan ke halaman Masuk bila belum masuk, lalu kembali ke halaman asal. */
export default function RequireAuth({ reason, children }: { reason: 'pesan' | 'sesi'; children: ReactNode }) {
  const user = useUser()
  const { pathname, search } = useLocation()
  if (!user) return <Navigate to={`/masuk?alasan=${reason}&next=${encodeURIComponent(pathname + search)}`} replace />
  return <>{children}</>
}
