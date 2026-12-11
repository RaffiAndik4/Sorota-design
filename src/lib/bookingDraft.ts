/** Isian pemesanan yang belum jadi pesanan, disimpan per mentor supaya tidak hilang saat refresh atau tombol kembali. */
export type BookingDraft = { slot: string; kebutuhan: string; whatsapp: string; usaha: string }

const key = (mentorId: string) => `sorota-draft-${mentorId}`

export function readDraft(mentorId: string): Partial<BookingDraft> {
  try {
    return JSON.parse(sessionStorage.getItem(key(mentorId)) ?? '{}')
  } catch {
    return {}
  }
}

export function saveDraft(mentorId: string, patch: Partial<BookingDraft>) {
  sessionStorage.setItem(key(mentorId), JSON.stringify({ ...readDraft(mentorId), ...patch }))
}

export function clearDraft(mentorId: string) {
  sessionStorage.removeItem(key(mentorId))
}
