import { useEffect, useSyncExternalStore } from 'react'

/** Penjaga keluar alur pesan: 'draft' = belum ada pesanan, 'unpaid' = pesanan sudah dibuat tapi belum dibayar. */
export type Guard = { kind: 'draft'; mentorId: string } | { kind: 'unpaid'; orderId: string; payTo: string } | null

let guard: Guard = null
const subs = new Set<() => void>()

export function useGuardValue() {
  return useSyncExternalStore(
    (cb) => (subs.add(cb), () => subs.delete(cb)),
    () => guard,
  )
}

/** Dipanggil halaman pemesanan/pembayaran selama pengguna masih di alur. */
export function useLeaveGuard(next: Guard) {
  const key = JSON.stringify(next)
  useEffect(() => {
    guard = key === 'null' ? null : (JSON.parse(key) as Guard)
    subs.forEach((f) => f())
    return () => {
      guard = null
      subs.forEach((f) => f())
    }
  }, [key])
}
