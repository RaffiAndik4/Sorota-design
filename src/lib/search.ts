import type { CategoryId } from '../data/mentors'

// Iterasi 2 (temuan T3: "promosi" tidak menemukan mentor). Kata sehari-hari pelaku UMKM dipetakan ke kategori.
const synonyms: Record<CategoryId, string[]> = {
  pemasaran: ['promosi', 'promo', 'iklan', 'jualan', 'penjualan', 'pembeli', 'pelanggan', 'konsumen', 'sosmed', 'media sosial', 'instagram', 'tiktok', 'marketing', 'branding', 'merek', 'laris', 'sepi', 'omzet'],
  keuangan: ['hpp', 'harga pokok', 'harga jual', 'harga', 'modal', 'untung', 'laba', 'rugi', 'pembukuan', 'catatan keuangan', 'kas', 'pajak', 'pinjaman', 'utang', 'biaya'],
  menu: ['menu', 'resep', 'rasa', 'produk', 'kemasan', 'packaging', 'frozen', 'makanan', 'minuman', 'kuliner'],
  operasional: ['operasional', 'stok', 'bahan baku', 'karyawan', 'pegawai', 'sdm', 'alur kerja', 'dapur', 'produksi', 'supplier', 'pemasok', 'berantakan'],
  legalitas: ['izin', 'perizinan', 'nib', 'pirt', 'halal', 'sertifikat', 'pt', 'cv', 'legal', 'hukum', 'merek dagang', 'haki'],
  strategi: ['strategi', 'rencana', 'bisnis plan', 'ekspansi', 'cabang', 'kembangkan', 'mulai usaha', 'ide bisnis', 'investor'],
}

/** Kategori yang cocok dengan kata kunci (mis. "promosi" -> pemasaran). */
export function categoriesForTerm(term: string): CategoryId[] {
  const t = term.trim().toLowerCase()
  if (!t) return []
  const hit = (w: string) =>
    w.length <= 3 ? new RegExp(`(^|\\s)${w}(\\s|$)`).test(t) : t.includes(w) || (t.length > 3 && w.includes(t))
  return (Object.keys(synonyms) as CategoryId[]).filter((c) => synonyms[c].some(hit))
}
