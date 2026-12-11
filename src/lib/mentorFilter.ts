import { mentorDays, type Mentor } from '../data/mentors'

/** Filter = menyaring (siapa yang tampil). Urutan = mengurutkan hasil saringan. Keduanya terpisah. */
export type MentorFilter = {
  jadwal: 'semua' | 'hari-ini' | 'besok' | '3-hari'
  harga: 'semua' | 'le75' | '75-150' | 'gt150'
  pengalaman: 'semua' | 'lt5' | '5-9' | '10'
  gender: 'semua' | 'P' | 'L'
}

/** Urutan hanya mengubah susunan. 'rekomendasi' = bawaan, tidak tampil sebagai pilihan., tidak menyembunyikan mentor. */
export type MentorSort = 'rekomendasi' | 'ulasan-terbaik' | 'ulasan-terbanyak' | 'termurah' | 'termahal'
export const sortOptions: { value: MentorSort; label: string }[] = [
  { value: 'ulasan-terbaik', label: 'Ulasan terbaik' },
  { value: 'ulasan-terbanyak', label: 'Ulasan terbanyak' },
  { value: 'termurah', label: 'Harga terendah' },
  { value: 'termahal', label: 'Harga tertinggi' },
]

export const emptyFilter: MentorFilter = { jadwal: 'semua', harga: 'semua', pengalaman: 'semua', gender: 'semua' }

export const filterGroups: { key: keyof MentorFilter; label: string; options: { value: string; label: string }[] }[] = [
  { key: 'jadwal', label: 'Bisa kapan', options: [{ value: 'hari-ini', label: 'Hari ini' }, { value: 'besok', label: 'Besok' }, { value: '3-hari', label: '3 hari ke depan' }] },
  { key: 'harga', label: 'Harga per sesi', options: [{ value: 'le75', label: 'Sampai Rp75rb' }, { value: '75-150', label: 'Rp75–150rb' }, { value: 'gt150', label: 'Di atas Rp150rb' }] },
  { key: 'pengalaman', label: 'Pengalaman', options: [{ value: 'lt5', label: 'Di bawah 5 tahun' }, { value: '5-9', label: '5–9 tahun' }, { value: '10', label: '10 tahun ke atas' }] },
  { key: 'gender', label: 'Jenis kelamin', options: [{ value: 'P', label: 'Perempuan' }, { value: 'L', label: 'Laki-laki' }] },
]

export function activeCount(f: MentorFilter) {
  return (Object.keys(f) as (keyof MentorFilter)[]).filter((k) => f[k] !== 'semua').length
}

export function matchFilter(m: Mentor, f: MentorFilter) {
  if (f.jadwal !== 'semua') {
    const days = mentorDays(m)
    const span = f.jadwal === 'hari-ini' ? [0] : f.jadwal === 'besok' ? [1] : [0, 1, 2]
    if (!span.some((i) => days[i]?.times.length)) return false
  }
  if (f.harga === 'le75' && m.price > 75000) return false
  if (f.harga === '75-150' && (m.price <= 75000 || m.price > 150000)) return false
  if (f.harga === 'gt150' && m.price <= 150000) return false
  if (f.pengalaman === 'lt5' && m.experienceYears >= 5) return false
  if (f.pengalaman === '5-9' && (m.experienceYears < 5 || m.experienceYears > 9)) return false
  if (f.pengalaman === '10' && m.experienceYears < 10) return false
  if (f.gender !== 'semua' && m.gender !== f.gender) return false
  return true
}
