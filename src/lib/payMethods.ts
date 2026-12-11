import { useEffect, useState } from 'react'

export type PayGroup = 'qris' | 'va' | 'ewallet'

// Grup metode: QRIS satu pilihan, VA dan e-wallet punya pilihan di dalamnya
export const payGroups: { id: PayGroup; label: string; note: string; options: string[] }[] = [
  { id: 'qris', label: 'QRIS', note: 'Scan pakai bank atau e-wallet apa pun', options: ['QRIS'] },
  { id: 'va', label: 'Virtual Account', note: 'BCA, BRI, BNI, Mandiri', options: ['BCA', 'BRI', 'BNI', 'Mandiri'] },
  { id: 'ewallet', label: 'E-wallet', note: 'GoPay, OVO, DANA, ShopeePay', options: ['GoPay', 'OVO', 'DANA', 'ShopeePay'] },
]

export function groupOf(method?: string): PayGroup {
  return payGroups.find((g) => g.options.includes(method ?? ''))?.id ?? 'qris'
}

/** Label lengkap untuk ditampilkan, mis. "Virtual Account BCA". */
export function methodLabel(method?: string) {
  const g = groupOf(method)
  return g === 'qris' ? 'QRIS' : g === 'va' ? `Virtual Account ${method}` : method ?? ''
}

// Nomor VA dummy yang tetap sama untuk satu pesanan
const vaPrefix: Record<string, string> = { BCA: '39012', BRI: '88810', BNI: '98820', Mandiri: '89508' }
export function vaNumber(bank: string, orderId: string) {
  const digits = orderId.replace(/\D/g, '').padEnd(6, '7').slice(-6)
  return `${vaPrefix[bank] ?? '80000'}0812${digits}`
}

export const vaSteps: Record<string, string[]> = {
  'm-banking': ['Buka aplikasi m-banking, pilih Transfer lalu Virtual Account.', 'Masukkan nomor Virtual Account di atas.', 'Cek nama Sorota dan nominalnya, lalu konfirmasi dengan PIN.'],
  ATM: ['Masukkan kartu dan PIN, pilih Transfer lalu Virtual Account.', 'Masukkan nomor Virtual Account di atas.', 'Cek nama Sorota dan nominalnya, lalu konfirmasi.'],
}

export function useCountdown(until: string) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const ms = until ? Math.max(0, new Date(until).getTime() - now) : 0
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
