import { useSyncExternalStore } from 'react'

/**
 * Data yang diatur mentor dari dashboard (prototipe: disimpan di perangkat).
 * - availability: jam kosong mingguan + tanggal libur → dipakai layar booking pengguna.
 * - profile: perubahan profil → tampil di profil publik.
 */
export type Weekly = Record<number, string[]> // 0 = Minggu … 6 = Sabtu, isi "09:00"
export type Availability = { weekly: Weekly; off: string[] /* "YYYY-MM-DD" */; noticeHours: number }
export type ProfilePatch = Partial<{ headline: string; summary: string; topics: string[]; price: number }>

type State = { availability: Record<string, Availability>; profile: Record<string, ProfilePatch> }

/** Pilihan jam yang bisa dibuka mentor (sesi 60 menit). */
export const HOUR_OPTIONS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '19:00', '20:00']

const KEY = 'sorota.mentor.v1'
const listeners = new Set<() => void>()
let cache: State | null = null

function read(): State {
  if (cache) return cache
  try {
    cache = { availability: {}, profile: {}, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    cache = { availability: {}, profile: {} }
  }
  return cache!
}

function write(next: State) {
  cache = next
  localStorage.setItem(KEY, JSON.stringify(next))
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Jadwal bawaan bila mentor belum pernah mengatur: Senin–Jumat, 4 jam berbeda per mentor. */
export function defaultAvailability(seed: number): Availability {
  const weekly: Weekly = { 0: [], 6: [] }
  for (let d = 1; d <= 5; d++) weekly[d] = [0, 2, 5, 7].map((k) => HOUR_OPTIONS[(seed + d + k) % HOUR_OPTIONS.length]).sort()
  return { weekly, off: [], noticeHours: 1 }
}

export const getAvailability = (mentorId: string, seed: number) => read().availability[mentorId] ?? defaultAvailability(seed)
export const useAvailability = (mentorId: string, seed: number) => {
  const s = useSyncExternalStore(subscribe, read, read)
  return s.availability[mentorId] ?? defaultAvailability(seed)
}
export const saveAvailability = (mentorId: string, a: Availability) => write({ ...read(), availability: { ...read().availability, [mentorId]: a } })

export const getProfilePatch = (mentorId: string): ProfilePatch => read().profile[mentorId] ?? {}
export const useProfilePatch = (mentorId: string) => useSyncExternalStore(subscribe, read, read).profile[mentorId] ?? {}
export const saveProfile = (mentorId: string, p: ProfilePatch) => write({ ...read(), profile: { ...read().profile, [mentorId]: { ...getProfilePatch(mentorId), ...p } } })

export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
