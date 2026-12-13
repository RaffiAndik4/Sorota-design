import { categories, type CategoryId, type Mentor } from '../data/mentors'

/**
 * Pencarian pintar (gaya Netflix): kata apa pun tetap menghasilkan mentor.
 * 1) normalisasi + buang kata umum, 2) cocokkan persis / awalan / salah ketik,
 * 3) kata sehari-hari dipetakan ke kategori & sektor, 4) diberi skor lalu diurutkan.
 * Tidak ada yang cocok? Tetap tampilkan mentor paling mendekati + saran ejaan.
 */

// Kata sehari-hari UMKM -> kategori (diperluas dari temuan uji iterasi 1)
const synonyms: Record<CategoryId, string[]> = {
  pemasaran: ['promosi', 'promo', 'iklan', 'ads', 'jualan', 'penjualan', 'jual', 'pembeli', 'pelanggan', 'konsumen', 'sosmed', 'media sosial', 'instagram', 'ig', 'tiktok', 'facebook', 'whatsapp', 'marketing', 'branding', 'brand', 'merek', 'laris', 'sepi', 'omzet', 'viral', 'konten', 'endorse', 'marketplace', 'shopee', 'tokopedia', 'online', 'toko online', 'foto produk', 'caption', 'followers', 'diskon', 'reseller', 'dropship'],
  keuangan: ['hpp', 'harga pokok', 'harga jual', 'harga', 'modal', 'untung', 'laba', 'rugi', 'bangkrut', 'pembukuan', 'catatan keuangan', 'keuangan', 'uang', 'duit', 'kas', 'arus kas', 'cashflow', 'pajak', 'pinjaman', 'kur', 'kredit', 'utang', 'hutang', 'piutang', 'cicilan', 'bank', 'biaya', 'gaji', 'anggaran', 'budget', 'laporan', 'akuntansi', 'margin', 'boros', 'tabungan', 'investasi'],
  menu: ['menu', 'resep', 'rasa', 'produk', 'kemasan', 'packaging', 'frozen', 'makanan', 'minuman', 'kuliner', 'kopi', 'kafe', 'cafe', 'kue', 'roti', 'snack', 'camilan', 'katering', 'catering', 'warung', 'restoran', 'sate', 'bakso', 'mie', 'mi ayam', 'nasi', 'ayam', 'geprek', 'seblak', 'martabak', 'gorengan', 'es teh', 'jus', 'dimsum', 'kerupuk', 'keripik', 'sambal', 'rendang', 'soto', 'pecel', 'angkringan', 'warteg', 'kedai', 'inovasi', 'varian', 'label'],
  operasional: ['operasional', 'stok', 'persediaan', 'gudang', 'bahan baku', 'karyawan', 'pegawai', 'sdm', 'tim', 'rekrut', 'alur kerja', 'sop', 'dapur', 'produksi', 'supplier', 'pemasok', 'berantakan', 'kirim', 'pengiriman', 'logistik', 'kasir', 'efisien'],
  legalitas: ['izin', 'perizinan', 'nib', 'pirt', 'halal', 'bpom', 'sertifikat', 'pt', 'cv', 'legal', 'hukum', 'merek dagang', 'haki', 'kontrak', 'perjanjian', 'badan usaha', 'npwp', 'oss'],
  strategi: ['strategi', 'rencana', 'bisnis plan', 'business plan', 'ekspansi', 'cabang', 'franchise', 'waralaba', 'kembangkan', 'berkembang', 'mulai usaha', 'mulai', 'ide bisnis', 'ide', 'investor', 'pesaing', 'kompetitor', 'target', 'naik kelas', 'scale', 'model bisnis', 'pivot'],
}

// Kata yang tidak membawa makna pencarian
const stop = new Set(['cara', 'gimana', 'bagaimana', 'saya', 'aku', 'kami', 'usaha', 'usahaku', 'bisnis', 'bisnisku', 'yang', 'untuk', 'buat', 'mau', 'ingin', 'pengen', 'agar', 'supaya', 'biar', 'dan', 'atau', 'di', 'ke', 'dari', 'dengan', 'tentang', 'soal', 'masalah', 'bantu', 'tolong', 'mentor', 'cari', 'ya', 'nih', 'dong', 'apa', 'ini', 'itu', 'lebih', 'jadi', 'kok', 'tidak', 'nggak', 'gak', 'bisa', 'banget', 'sangat', 'punya', 'sedang', 'lagi', 'belum', 'sudah', 'udah'])

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()

/** Pemotong imbuhan sederhana bahasa Indonesia: "pemasaran" -> "pasar", "promosikan" -> "promosi". */
function stem(w: string) {
  if (w.length <= 4) return w
  let s = w.replace(/(nya|lah|kah|ku|mu)$/, '')
  s = s.replace(/(kan|an|i)$/, (m) => (s.length - m.length >= 4 ? '' : m))
  s = s.replace(/^(meng|meny|mem|men|me|peng|peny|pem|pen|pe|ber|be|ter|di|ke|se)/, (m) => (s.length - m.length >= 4 ? '' : m))
  return s
}

function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}
const allow = (w: string) => (w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0)

/** Seberapa mirip kata kueri dengan kata dokumen: 1 persis, 0.85 bentuk dasar sama, 0.7 awalan, 0.55 salah ketik. */
function sim(q: string, d: string) {
  if (q === d) return 1
  if (stem(q) === stem(d)) return 0.85
  if (q.length >= 3 && d.startsWith(q)) return 0.7
  const k = allow(q)
  return k && lev(q, d, k) <= k ? 0.55 : 0
}

export const tokens = (s: string) => norm(s).split(' ').filter((w) => w && !stop.has(w))

type Doc = { m: Mentor; fields: { words: string[]; weight: number }[] }
const docCache = new WeakMap<Mentor, Doc>()
function doc(m: Mentor): Doc {
  let d = docCache.get(m)
  if (!d) {
    const cat = categories.find((c) => c.id === m.category)?.label ?? ''
    d = {
      m,
      fields: [
        { words: tokens(m.name), weight: 3 },
        { words: tokens(m.topics.join(' ')), weight: 3 },
        { words: tokens(`${m.headline} ${cat}`), weight: 2 },
        { words: tokens(m.sectors.join(' ')), weight: 2 },
        { words: tokens(m.summary), weight: 1 },
      ],
    }
    docCache.set(m, d)
  }
  return d
}

/** Kategori yang dimaksud kueri, termasuk saat salah ketik ("promsi" -> pemasaran). */
export function intentCategories(query: string): CategoryId[] {
  const q = norm(query)
  const ws = tokens(query)
  if (!ws.length) return []
  return (Object.keys(synonyms) as CategoryId[]).filter((c) =>
    synonyms[c].some((syn) => (syn.includes(' ') ? q.includes(syn) : ws.some((w) => sim(w, syn) >= 0.7 || (w.length >= 5 && sim(w, syn) > 0)))),
  )
}

const vocab = (() => {
  const v = new Set<string>()
  Object.values(synonyms).flat().forEach((s) => s.split(' ').forEach((w) => w.length >= 3 && v.add(w)))
  return [...v]
})()

/** "Maksudmu …?" untuk kata yang tidak dikenal (ejaan terdekat dari kosakata). */
export function suggest(query: string, mentors: Mentor[]): string | undefined {
  const ws = tokens(query)
  if (!ws.length) return undefined
  const known = new Set([...vocab, ...mentors.flatMap((m) => doc(m).fields.flatMap((f) => f.words))])
  let changed = false
  const out = ws.map((w) => {
    if (known.has(w) || w.length < 4) return w
    let best = w
    let bestD = 3
    for (const k of known) {
      const d = lev(w, k, 2)
      if (d < bestD) {
        bestD = d
        best = k
      }
    }
    if (best !== w) changed = true
    return best
  })
  return changed ? out.join(' ') : undefined
}

export type Ranked = { m: Mentor; score: number; why?: string }

/** Skor relevansi tiap mentor untuk kueri. Skor 0 = tidak terkait langsung. */
export function rankMentors(query: string, mentors: Mentor[]): Ranked[] {
  const ws = tokens(query)
  if (!ws.length) return mentors.map((m) => ({ m, score: 0 }))
  const cats = intentCategories(query)
  return mentors.map((m) => {
    const d = doc(m)
    let score = 0
    let why: string | undefined
    for (const w of ws) {
      let best = 0
      for (const f of d.fields) for (const dw of f.words) best = Math.max(best, sim(w, dw) * f.weight)
      score += best
      if (best >= 2 && !why) why = m.topics.find((t) => tokens(t).some((x) => sim(w, x) > 0)) ?? undefined
    }
    if (cats.includes(m.category)) {
      score += 2.5
      why ??= categories.find((c) => c.id === m.category)?.label
    }
    return { m, score, why }
  })
}
