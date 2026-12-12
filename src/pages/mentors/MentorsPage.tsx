import {
  ChefHat,
  LayoutGrid,
  Lightbulb,
  Megaphone,
  Scale,
  Search,
  SearchX,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import ChipScroller from "../../components/ui/ChipScroller";
import OrdersList from "../../components/orders/OrdersList";
import MentorPhotoCard from "../../components/ui/MentorPhotoCard";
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
import { useUser } from "../../lib/authStore";
import { useOrders } from "../../lib/ordersStore";
import { categoriesForTerm } from "../../lib/search";
import { useReviewStats } from "../../data/reviews";
import { buttonClasses } from "../../components/ui/buttonStyles";
import { LogIn, SlidersHorizontal } from "lucide-react";
import MentorFilterDialog from "../../components/mentors/MentorFilterDialog";
import Coachmark from "../../components/ui/Coachmark";
import { activeCount, emptyFilter, matchFilter, sortOptions, type MentorFilter, type MentorSort } from "../../lib/mentorFilter";

// Warna dekoratif per kategori (ikon 700 di atas latar 100 = kontras aman; terpilih: latar 700 + ikon putih)
const categoryTone: Record<string, { idle: string; on: string }> = {
  semua: {
    idle: "bg-primary-subtle text-primary-darker",
    on: "bg-primary-darker text-white",
  },
  keuangan: { idle: "bg-blue-100 text-blue-700", on: "bg-blue-700 text-white" },
  pemasaran: {
    idle: "bg-amber-100 text-amber-700",
    on: "bg-amber-700 text-white",
  },
  menu: { idle: "bg-rose-100 text-rose-700", on: "bg-rose-700 text-white" },
  operasional: {
    idle: "bg-violet-100 text-violet-700",
    on: "bg-violet-700 text-white",
  },
  legalitas: {
    idle: "bg-teal-100 text-teal-700",
    on: "bg-teal-700 text-white",
  },
  strategi: {
    idle: "bg-orange-100 text-orange-700",
    on: "bg-orange-700 text-white",
  },
};

const categoryIcons: Record<string, LucideIcon> = {
  semua: LayoutGrid,
  keuangan: Wallet,
  pemasaran: Megaphone,
  menu: UtensilsCrossed,
  operasional: ChefHat,
  legalitas: Scale,
  strategi: Lightbulb,
};

export default function MentorsPage() {
  const [params, setParams] = useSearchParams();
  const tabSesi = params.get("tab") === "sesi";
  usePageTitle(tabSesi ? "Sesi saya" : "Daftar Mentor");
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
  const user = useUser();
  const orders = useOrders(user?.email);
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
  const pick = (f: MentorFilter) => {
    const term = cari.trim().toLowerCase();
    // Iterasi 2: kata sehari-hari ("promosi", "HPP") juga dicocokkan ke kategorinya
    const related = categoriesForTerm(term);
    return mentors.filter((m) => {
      if (kebutuhan !== "semua" && !inCategory(m, kebutuhan)) return false;
      if (!matchFilter(m, f)) return false;
      if (!term) return true;
      const text = [m.name, m.headline, m.summary, ...m.topics, ...m.sectors]
        .join(" ")
        .toLowerCase();
      return text.includes(term) || related.some((c) => inCategory(m, c));
    });
  };
  const filtered = pick(filter);
  const shown = [...filtered];
  if (sort === "termurah") shown.sort((a, b) => a.price - b.price);
  if (sort === "termahal") shown.sort((a, b) => b.price - a.price);
  if (sort === "ulasan-terbaik") shown.sort((a, b) => (stats(b.id).rating ?? 0) - (stats(a.id).rating ?? 0) || stats(b.id).count - stats(a.id).count);
  if (sort === "ulasan-terbanyak") shown.sort((a, b) => stats(b.id).count - stats(a.id).count);
  // Angka di tombol: jumlah filter aktif + 1 kalau urutan bukan bawaan
  const nFilter = activeCount(filter) + (sort === "rekomendasi" ? 0 : 1);
  const sortLabel = sortOptions.find((o) => o.value === sort)?.label ?? "";

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    update({ cari: q });
  };

  const reset = () => {
    setQ("");
    setFilter(emptyFilter);
    setParams({}, { replace: true });
  };

  return (
    <>
      {/* Tanpa hero: daftar mentor langsung terlihat di layar pertama (pengguna datang untuk memilih, bukan membaca) */}
      <h1 className="sr-only">{tabSesi ? "Sesi saya" : "Daftar mentor"}</h1>
      {/* Tutorial kunjungan pertama: sorot kartu mentor lalu tombol filter */}
      {!tabSesi && (
        <Coachmark
          id="daftar-mentor"
          steps={[
            { target: "mentor-card", title: "Pilih mentormu", body: "Ketuk kartu untuk melihat profil, ulasan, dan jadwal mentor." },
            { target: "filter", title: "Saring sesuai kebutuhan", body: "Atur jadwal, harga, pengalaman, atau urutkan berdasarkan ulasan." },
          ]}
        />
      )}
      <section aria-label="Eksplor mentor" className="px-4 pt-24 pb-24 sm:px-8 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          {/* Tab: Eksplor / Sesi Saya */}
          <nav
            aria-label="Bagian mentor"
            className="flex gap-6 border-b border-border"
          >
            <Link
              to="/mentor"
              aria-current={tabSesi ? undefined : "page"}
              className={`-mb-px inline-flex min-h-11 items-center border-b-2 px-1 text-body ${
                tabSesi
                  ? "border-transparent font-medium text-muted-foreground hover:text-ink"
                  : "border-primary-darker font-semibold text-ink"
              }`}
            >
              Eksplor
            </Link>
            <Link
              to="/mentor?tab=sesi"
              aria-current={tabSesi ? "page" : undefined}
              className={`-mb-px inline-flex min-h-11 items-center gap-2 border-b-2 px-1 text-body ${
                tabSesi
                  ? "border-primary-darker font-semibold text-ink"
                  : "border-transparent font-medium text-muted-foreground hover:text-ink"
              }`}
            >
              Sesi saya
              {orders.length > 0 && (
                <span className="rounded-full bg-muted px-2 py-0.5 text-caption font-semibold text-ink">
                  {orders.length}
                </span>
              )}
            </Link>
          </nav>

          {tabSesi ? (
            <div className="mt-6 min-w-0">
              {user ? (
                <OrdersList />
              ) : (
                <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-primary-subtle text-primary-darker">
                    <LogIn size={28} strokeWidth={1.75} aria-hidden />
                  </div>
                  <h2 className="text-h3 text-ink">Masuk untuk melihat sesimu</h2>
                  <p className="text-small text-muted-foreground">
                    Semua pesanan dan statusnya tersimpan di akunmu.
                  </p>
                  <Link
                    to="/masuk?alasan=sesi&next=%2Fmentor%3Ftab%3Dsesi"
                    className={`${buttonClasses("primary", "md")} mt-2`}
                  >
                    Masuk atau daftar
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Pencarian + urutan */}
              <div className="mt-4 flex items-center gap-2">
                <form
                  role="search"
                  onSubmit={onSearch}
                  className="flex w-full min-w-0 flex-1 items-center gap-2 rounded-full border border-input bg-card pl-5 transition-[border-color,box-shadow] duration-200 focus-within:border-primary-darker focus-within:shadow-md"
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
                      onChange={(e) => setQ(e.target.value)}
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
                  <button
                    type="submit"
                    className="m-1 inline-flex min-h-10 shrink-0 items-center rounded-full bg-highlight px-6 text-small font-semibold text-ink transition-colors duration-200 hover:bg-highlight-light"
                  >
                    Cari
                  </button>
                </form>
                {/* Urutkan & filter: menempel di kanan kolom cari (pola e-commerce), bukan di baris kategori */}
                <button
                  type="button"
                  data-tour="filter"
                  onClick={() => setFilterOpen(true)}
                  aria-label={`Urutkan dan filter${nFilter ? `, ${nFilter} aktif` : ""}`}
                  className={`relative inline-flex size-[3.125rem] shrink-0 items-center justify-center gap-2 rounded-full border text-small font-medium text-ink transition-colors duration-200 lg:w-auto lg:px-5 ${nFilter ? "border-primary-darker bg-primary-subtle" : "border-input bg-card hover:bg-muted"}`}
                >
                  <SlidersHorizontal size={20} strokeWidth={1.75} aria-hidden />
                  <span className="hidden lg:inline">Filter</span>
                  {nFilter > 0 && (
                    <span className="absolute -top-1 -right-1 inline-flex size-5 items-center justify-center rounded-full bg-primary-darker text-caption font-semibold text-white lg:static">{nFilter}</span>
                  )}
                </button>
              </div>

              {/* Kategori: satu baris ramping (bisa digeser di HP) */}
              <div className="mt-3 flex">
                <div className="flex min-w-0 flex-1 flex-col">
                <ChipScroller label="Filter kebutuhan usaha" watch={kebutuhan}>
                  <ul className="flex w-max gap-2">
                    {[{ id: "semua", label: "Semua" }, ...activeCategories].map(
                      (c) => {
                        const Icon = categoryIcons[c.id];
                        const on = kebutuhan === c.id;
                        return (
                          <li key={c.id} className="snap-start">
                            <button
                              type="button"
                              aria-pressed={on}
                              onClick={() => update({ kebutuhan: c.id })}
                              className={`inline-flex min-h-11 items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-small font-medium whitespace-nowrap text-ink transition-colors duration-200 ${
                                on
                                  ? "border-primary-darker bg-primary-subtle"
                                  : "border-border bg-card hover:bg-muted"
                              }`}
                            >
                              <span
                                className={`flex size-7 items-center justify-center rounded-full ${on ? categoryTone[c.id].on : categoryTone[c.id].idle}`}
                              >
                                <Icon
                                  size={15}
                                  strokeWidth={1.75}
                                  aria-hidden
                                />
                              </span>
                              {c.label}
                            </button>
                          </li>
                        );
                      },
                    )}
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

              <p
                className="mt-4 text-small text-muted-foreground"
                aria-live="polite"
              >
                Menampilkan {shown.length} mentor
                {sort !== "rekomendasi" && <> · urut {sortLabel.toLowerCase()}</>}
                {cari.trim() && <> untuk &ldquo;{cari.trim()}&rdquo;</>}
                {categoriesForTerm(cari).length > 0 && (
                  <> · termasuk topik {categoriesForTerm(cari).map(categoryLabel).join(", ")}</>
                )}
              </p>

              {shown.length > 0 ? (
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                  {shown.map((m) => (
                    <li key={m.id} data-tour={m.id === shown[0]?.id ? "mentor-card" : undefined}>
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
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="mx-auto mt-10 flex max-w-sm flex-col items-center gap-3 py-10 text-center">
                  <div className="flex size-14 items-center justify-center rounded-full bg-primary-subtle text-primary-darker">
                    <SearchX size={28} strokeWidth={1.75} aria-hidden />
                  </div>
                  <h2 className="text-h3 text-ink">
                    Belum ada mentor yang cocok
                  </h2>
                  <p className="text-small text-muted-foreground">
                    Coba kata kunci lain atau hapus filternya untuk melihat
                    semua mentor.
                  </p>
                  <Button variant="secondary" className="mt-2" onClick={reset}>
                    Hapus filter
                  </Button>
                </div>
              )}

              <p className="mt-10 text-caption text-muted-foreground">
                Data mentor dan harga disalin dari desain Sorota. Detail dua
                mentor terakhir masih perlu dilengkapi.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
}
