import { Search, SearchX } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import ChipScroller from "../../components/ui/ChipScroller";
import MentorPhotoCard from "../../components/ui/MentorPhotoCard";
import { categoryIcons, categoryTone } from "../../lib/categoryStyle";
import {
  activeCategories,
  categoryLabel,
  inCategory,
  mentors,
} from "../../data/mentors";
import { usePageTitle } from "../../hooks/usePageTitle";
import {
  searchWords,
  usePrefersReducedMotion,
  useTypewriter,
} from "../../hooks/useTypewriter";
import { rupiah } from "../../lib/format";
import { intentCategories, rankMentors, type Ranked } from "../../lib/smartSearch";
import type { Mentor } from "../../data/mentors";
import { useReviewStats } from "../../data/reviews";
import { SlidersHorizontal } from "lucide-react";
import MentorFilterDialog from "../../components/mentors/MentorFilterDialog";
import Coachmark from "../../components/ui/Coachmark";
import { activeCount, emptyFilter, matchFilter, sortOptions, type MentorFilter, type MentorSort } from "../../lib/mentorFilter";

// Warna dekoratif per kategori (ikon 700 di atas latar 100 = kontras aman; terpilih: latar 700 + ikon putih)
export default function MentorsPage() {
  const [params, setParams] = useSearchParams();
  const tabSesi = params.get("tab") === "sesi";
  usePageTitle("Daftar Mentor");
  const kebutuhan = params.get("kebutuhan") ?? "semua";
  const cari = params.get("cari") ?? "";
  const [q, setQ] = useState(cari);
  const [sort, setSort] = useState<MentorSort>("rekomendasi");
  const [filter, setFilter] = useState<MentorFilter>(emptyFilter);
  const [filterOpen, setFilterOpen] = useState(false);
  const searchId = useId();
  const reduceMotion = usePrefersReducedMotion();
  const typed = useTypewriter(searchWords, q === "" && !reduceMotion);
  const typedShown = reduceMotion ? searchWords[0] : typed;
  const stats = useReviewStats();

  const update = (next: { kebutuhan?: string; cari?: string }) => {
    const p = new URLSearchParams(params);
    const k = next.kebutuhan ?? kebutuhan;
    const c = next.cari ?? cari;
    if (k && k !== "semua") p.set("kebutuhan", k);
    else p.delete("kebutuhan");
    if (c.trim()) p.set("cari", c.trim());
    else p.delete("cari");
    setParams(p, { replace: true });
  };

  // Langkah 1 menyaring (kategori, kata kunci, filter); langkah 2 mengurutkan hasilnya
  // Langkah 1: kategori + filter menyaring. Kata kunci TIDAK menyaring, hanya memberi skor (pencarian pintar)
  const pick = (f: MentorFilter) =>
    mentors.filter((m) => (kebutuhan === "semua" || inCategory(m, kebutuhan)) && matchFilter(m, f));
  const term = cari.trim();
  const ranked = rankMentors(term, pick(filter));
  const bySort = (a: Mentor, b: Mentor) =>
    sort === "termurah" ? a.price - b.price
    : sort === "termahal" ? b.price - a.price
    : sort === "ulasan-terbanyak" ? stats(b.id).count - stats(a.id).count
    : (stats(b.id).rating ?? 0) - (stats(a.id).rating ?? 0) || stats(b.id).count - stats(a.id).count;
  // Cocok = skor cukup tinggi; sisanya tetap tampil di "Mungkin juga membantu" (tidak pernah kosong)
  const MATCH = 1.5;
  const matched = (term ? ranked.filter((r) => r.score >= MATCH) : ranked)
    .sort((a, b) => (term && sort === "rekomendasi" ? b.score - a.score : 0) || bySort(a.m, b.m));
  const others = term
    ? ranked.filter((r) => r.score < MATCH).sort((a, b) => b.score - a.score || bySort(a.m, b.m))
    : [];
  const shown = matched.map((r) => r.m);
  const intents = intentCategories(term);
  // Angka di tombol: jumlah filter aktif + 1 kalau urutan bukan bawaan
  const nFilter = activeCount(filter) + (sort === "rekomendasi" ? 0 : 1);
  const sortLabel = sortOptions.find((o) => o.value === sort)?.label ?? "";

  const onSearch = (e: FormEvent) => {
    // Hasil sudah muncul saat mengetik; Enter cukup menutup keyboard di HP
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const reset = () => {
    setQ("");
    setFilter(emptyFilter);
    setParams({}, { replace: true });
  };


  const renderChip = (c: { id: string; label: string }) => {
    const Icon = categoryIcons[c.id];
    const on = kebutuhan === c.id;
    return (
      <button
        type="button"
        aria-pressed={on}
        onClick={() => update({ kebutuhan: c.id })}
        className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-small font-medium whitespace-nowrap text-ink transition-colors duration-200 ${
          on ? "border-primary-darker bg-primary-subtle" : "border-border bg-card hover:bg-muted"
        }`}
      >
        <span className={`flex size-7 shrink-0 items-center justify-center rounded-full ${on ? categoryTone[c.id].on : categoryTone[c.id].idle}`}>
          <Icon size={15} strokeWidth={1.75} aria-hidden />
        </span>
        {c.label}
      </button>
    );
  };


  const renderCard = ({ m, why }: Ranked, first: boolean) => (
    <li key={m.id} data-tour={first ? "mentor-card" : undefined} className="flex flex-col gap-1.5">
      <MentorPhotoCard
                        name={m.name}
                        headline={m.headline}
                        category={categoryLabel(m.category)}
                        topics={m.topics.slice(0, 2)}
                        price={rupiah(m.price)}
                        href={`/mentor/${m.id}`}
                        tone={m.index}
                        photo={m.photo}
                        photoPos={m.photoPos}
                        rating={stats(m.id).rating}
                        reviews={stats(m.id).count}
                        durationMin={m.durationMin}
                      />
      {term && why && <span className="px-1 text-caption text-muted-foreground">Cocok: {why}</span>}
    </li>
  );

  // Tautan lama /mentor?tab=sesi: Sesi saya kini halaman sendiri
  if (tabSesi) return <Navigate to="/sesi" replace />;
  return (
    <>
      {/* Tanpa hero: daftar mentor langsung terlihat di layar pertama (pengguna datang untuk memilih, bukan membaca) */}
      {/* Tutorial kunjungan pertama: sorot kartu mentor lalu tombol filter */}
      {(
        <Coachmark
          id="daftar-mentor"
          steps={[
            { target: "mentor-card", title: "Pilih mentormu", body: "Ketuk kartu untuk melihat profil, ulasan, dan jadwal mentor." },
            { target: "filter", title: "Saring sesuai kebutuhan", body: "Atur jadwal, harga, pengalaman, atau urutkan berdasarkan ulasan." },
          ]}
        />
      )}
      <section aria-label="Eksplor mentor" className="bg-linear-to-b from-primary-light via-primary-lighter to-transparent bg-size-[100%_520px] bg-no-repeat px-4 pt-24 pb-24 sm:px-8 lg:pt-28">
        <div className="mx-auto max-w-6xl">
          {/* Kepala halaman: di HP menggantikan navbar atas (navigasi utama ada di tab bawah) */}
          <div className="rounded-3xl border border-white/70 bg-card shadow-[0_8px_30px_-12px_rgba(22,101,52,0.25)] p-5 sm:p-7">
            <h1 className="text-h2 text-balance text-ink sm:text-h1">
              Pilih mentor yang <span className="text-primary-darker">paling ngerti</span> bisnismu.
            </h1>
            <p className="mt-2 max-w-xl text-small text-muted-foreground md:text-body">
              Lihat profil mentor, lalu booking sesi 1-on-1 yang private. Kamu yang memilih.
            </p>
          </div>

          <>
              {/* Pencarian + urutan */}
              <div className="mt-4 flex items-center gap-2">
                <form
                  role="search"
                  onSubmit={onSearch}
                  className="flex w-full min-w-0 flex-1 items-center gap-2 rounded-full border border-input bg-card pr-4 pl-5 transition-[border-color,box-shadow] duration-200 focus-within:border-primary-darker focus-within:shadow-md"
                >
                  <Search
                    size={20}
                    strokeWidth={1.75}
                    className="shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <label htmlFor={searchId} className="sr-only">
                    Cari nama atau keahlian mentor
                  </label>
                  <div className="group relative min-w-0 flex-1">
                    <input
                      id={searchId}
                      type="search"
                      value={q}
                      onChange={(e) => {
                        setQ(e.target.value);
                        update({ cari: e.target.value });
                      }}
                      enterKeyHint="search"
                      autoComplete="off"
                      className="min-h-12 w-full bg-transparent text-body text-ink outline-none"
                    />
                    {q === "" && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-body text-muted-foreground"
                      >
                        <span className="hidden sm:inline">
                          Cari mentor untuk&nbsp;
                        </span>
                        <span className="text-ink">{typedShown}</span>
                        <span className="ml-0.5 h-5 w-px animate-pulse bg-ink group-focus-within:hidden motion-reduce:animate-none" />
                      </span>
                    )}
                  </div>
                </form>
                {/* Urutkan & filter: menempel di kanan kolom cari (pola e-commerce), bukan di baris kategori */}
                <button
                  type="button"
                  data-tour="filter"
                  onClick={() => setFilterOpen(true)}
                  aria-label={`Urutkan dan filter${nFilter ? `, ${nFilter} aktif` : ""}`}
                  className={`relative inline-flex size-[3.125rem] shrink-0 items-center justify-center gap-2 rounded-full border text-small font-medium text-ink transition-colors duration-200 lg:w-auto lg:px-5 ${nFilter ? "border-primary-darker bg-highlight" : "border-highlight bg-highlight hover:bg-highlight-light"}`}
                >
                  <SlidersHorizontal size={20} strokeWidth={1.75} aria-hidden />
                  <span className="hidden lg:inline">Filter</span>
                  {nFilter > 0 && (
                    <span className="absolute -top-1 -right-1 inline-flex size-5 items-center justify-center rounded-full bg-primary-darker text-caption font-semibold text-white lg:static">{nFilter}</span>
                  )}
                </button>
              </div>

              {/* Kategori: satu baris yang bisa digeser, termasuk "Semua" */}
              <div className="mt-3 flex">
                <div className="flex min-w-0 flex-1 flex-col">
                  <ChipScroller label="Filter kebutuhan usaha" watch={kebutuhan}>
                    <ul className="flex w-max gap-2">
                      {[{ id: "semua", label: "Semua" }, ...activeCategories].map((c) => (
                        <li key={c.id} className="snap-start">
                          {renderChip(c)}
                        </li>
                      ))}
                    </ul>
                  </ChipScroller>
                </div>
                {filterOpen && (
                  <MentorFilterDialog
                    open={filterOpen}
                    sort={sort}
                    value={filter}
                    count={(f) => pick(f).length}
                    onClose={() => setFilterOpen(false)}
                    onApply={(so, f) => {
                      setSort(so);
                      setFilter(f);
                    }}
                  />
                )}
              </div>

              {/* Ringkasan hasil: apa yang dicari & dipahami sistem (visibility of system status) */}
              <div className="mt-4 flex flex-col gap-2" aria-live="polite">
                <p className="text-small text-muted-foreground">
                  {term ? (
                    matched.length ? (
                      <>
                        {matched.length} mentor cocok untuk &ldquo;{term}&rdquo;
                        {intents.length > 0 && <> · terkait {intents.map(categoryLabel).join(", ")}</>}
                      </>
                    ) : (
                      <>Menampilkan {others.length} mentor untuk &ldquo;{term}&rdquo;</>
                    )
                  ) : (
                    <>Menampilkan {shown.length} mentor</>
                  )}
                  {sort !== "rekomendasi" && <> · urut {sortLabel.toLowerCase()}</>}
                </p>
              </div>

              {ranked.length === 0 ? (
                <div className="mx-auto mt-10 flex max-w-sm flex-col items-center gap-3 py-10 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-primary-subtle text-primary-darker">
                    <SearchX size={28} strokeWidth={1.75} aria-hidden />
                  </div>
                  <h2 className="text-h3 text-ink">Filter terlalu sempit</h2>
                  <p className="text-small text-muted-foreground">Tidak ada mentor dengan kombinasi filter ini. Hapus filter untuk melihat semua mentor.</p>
                  <Button variant="secondary" className="mt-2" onClick={reset}>
                    Hapus filter
                  </Button>
                </div>
              ) : (
                <>
                  {matched.length > 0 && (
                    <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                      {matched.map((r, i) => renderCard(r, i === 0))}
                    </ul>
                  )}
                  {/* Tidak pernah kosong: mentor lain yang paling mendekati, seperti rak "Mungkin kamu suka" */}
                  {others.length > 0 && (
                    <section aria-label="Mungkin juga membantu" className={matched.length ? "mt-10" : ""}>
                      {matched.length > 0 && (
                        <h2 className="text-body font-semibold text-ink sm:text-h3">Mungkin juga membantu</h2>
                      )}
                      <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                        {others.map((r, i) => renderCard(r, matched.length === 0 && i === 0))}
                      </ul>
                    </section>
                  )}
                </>
              )}

              <p className="mt-10 text-caption text-muted-foreground">
                Data mentor dan harga disalin dari desain Sorota. Detail dua
                mentor terakhir masih perlu dilengkapi.
              </p>
          </>
        </div>
      </section>
    </>
  );
}
