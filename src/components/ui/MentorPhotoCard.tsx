import { Link } from "react-router-dom";
import { categoryIcons, categoryIdOf, categoryTone } from "../../lib/categoryStyle";
import { initials } from "../../lib/format";
import { Badge } from "./Badge";
import Rating from "./Rating";

const gradients = [
  "from-primary-lighter to-primary-light",
  "from-amber-100 to-highlight-light",
  "from-info-subtle to-[#bfd3f7]",
  "from-primary-subtle to-primary-lighter",
  "from-success-subtle to-primary-light",
  "from-muted to-input",
];

/** Kartu mentor: seluruh kartu bisa dipencet ke profil (pesan sesi ada di profil). Gaya referensi: area foto besar di atas. Foto asli menggantikan placeholder bila sudah ada (prop photo). */
export default function MentorPhotoCard({
  name,
  headline,
  category,
  topics,
  price,
  href,
  tone = 0,
  photo,
  photoPos = "50% 30%",
  rating,
  reviews,
  durationMin = 60,
}: {
  name: string;
  headline: string;
  category: string;
  topics: string[];
  price: string;
  href: string;
  tone?: number;
  photo?: string;
  photoPos?: string;
  rating?: number;
  reviews?: number;
  durationMin?: number;
}) {
  const catId = categoryIdOf(category);
  const CatIcon = catId ? categoryIcons[catId] : undefined;
  const catTone = catId ? categoryTone[catId].idle : "";
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-[box-shadow,translate] duration-200 hover:shadow-lg motion-safe:hover:-translate-y-0.5">
      <div
        className="relative block aspect-square overflow-hidden sm:aspect-[4/3]"
      >
        {photo ? (
          <img
            src={photo}
            alt=""
            className="size-full object-cover"
            style={{ objectPosition: photoPos }}
            loading="lazy"
          />
        ) : (
          <div
            aria-hidden
            className={`flex size-full items-center justify-center bg-linear-to-br ${gradients[tone % gradients.length]}`}
          >
            <span className="text-4xl font-semibold sm:text-[56px] tracking-tight text-ink/70 transition-transform duration-300 motion-safe:group-hover:scale-105">
              {initials(name)}
            </span>
          </div>
        )}
        <span className="absolute top-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-card/95 py-0.5 pr-2.5 pl-0.5 text-[11px] leading-4 font-medium text-ink shadow-xs sm:top-3 sm:left-3 sm:pr-3 sm:text-caption">
          {CatIcon && (
            <span className={`flex size-5 items-center justify-center rounded-full sm:size-6 ${catTone}`}>
              <CatIcon size={12} aria-hidden />
            </span>
          )}
          {category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
        <div>
          <h3 className="line-clamp-2 text-small leading-snug font-semibold text-ink sm:line-clamp-none sm:text-h3">
            {/* Tautan "melebar" ke seluruh kartu: satu target pencet, dibaca sekali oleh pembaca layar */}
            <Link to={href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-2 after:focus-visible:outline-primary-darker">
              {name}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-caption text-muted-foreground sm:text-small">
            {headline}
          </p>
        </div>
        {rating !== undefined && reviews ? (
          <Rating value={rating} count={reviews} />
        ) : (
          <p className="text-caption text-muted-foreground">Belum ada ulasan</p>
        )}
        <ul className="hidden flex-wrap gap-2 sm:flex" aria-label="Topik">
          {topics.map((t) => (
            <li key={t}>
              <Badge>{t}</Badge>
            </li>
          ))}
        </ul>
        <div className="mt-auto border-t border-border pt-3 sm:pt-4">
          <p className="text-small whitespace-nowrap text-ink">
            <span className="text-small font-semibold sm:text-h3">{price}</span>{" "}
            <span className="text-muted-foreground">/ {durationMin} menit</span>
          </p>
        </div>
      </div>
    </article>
  );
}
