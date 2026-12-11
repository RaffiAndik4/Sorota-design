/**
 * Mode demo untuk presentasi: tautan "Simulasi" & info akun contoh hanya tampil bila aktif.
 * Aktifkan dengan membuka URL apa pun + ?demo=1, matikan dengan ?demo=0. Tersimpan selama tab terbuka.
 * Saat usability test, biarkan mati supaya peserta tidak bingung.
 */
const KEY = 'sorota.demo'

export function isDemo() {
  if (typeof window === 'undefined') return false
  const q = new URLSearchParams(window.location.search).get('demo')
  if (q === '1') sessionStorage.setItem(KEY, '1')
  if (q === '0') sessionStorage.removeItem(KEY)
  return sessionStorage.getItem(KEY) === '1'
}
