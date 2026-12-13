import { useLocation } from 'react-router-dom'

/** Halaman yang memakai tab bawah: area "aplikasi" (eksplor mentor, sesi, akun). Landing & halaman info tidak. */
export const showsTabBar = (pathname: string) =>
  /^\/(mentor(\/[^/]+(\/ulasan)?)?|sesi|akun|masuk|pesanan\/[^/]+)$/.test(pathname)

/** Halaman yang sudah punya bilah tombol sendiri di bawah (profil mentor, pesan, bayar): tab bar disembunyikan. */
export const hasOwnBottomBar = (pathname: string) =>
  /^\/(mentor\/[^/]+(\/pesan(\/kebutuhan)?)?|pesanan\/[^/]+\/(bayar|instruksi))$/.test(pathname) && !/^\/mentor\/[^/]+\/ulasan$/.test(pathname)

// Detail pesanan & pembayaran termasuk "Sesi saya"; profil & pemesanan mentor termasuk "Eksplor".
export function useIsActive() {
  const { pathname } = useLocation()
  return (to: string, end?: boolean) => {
    if (to === '/sesi') return pathname === '/sesi' || pathname.startsWith('/pesanan')
    if (to === '/mentor') return pathname === '/mentor' || pathname.startsWith('/mentor/')
    return end ? pathname === to : pathname === to || pathname.startsWith(to + '/')
  }
}
