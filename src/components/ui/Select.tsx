import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

export type SelectOption<T extends string> = { value: T; label: string };

/**
 * Dropdown bergaya Sorota (pola listbox ARIA). Menggantikan <select> bawaan browser yang daftarnya
 * tidak bisa distyling. Keyboard: Panah atas/bawah, Home/End, Enter/Spasi memilih, Escape menutup.
 */
export default function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  className = "",
  placeholder,
  invalid = false,
  valid = false,
  pill = true,
}: {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (v: T) => void;
  className?: string;
  /** Teks saat belum ada pilihan (value tidak cocok dengan opsi mana pun) */
  placeholder?: string;
  /** Tandai merah bila pilihan wajib belum diisi */
  invalid?: boolean;
  /** Garis hijau bila pilihan wajib sudah diisi */
  valid?: boolean;
  /** true: bentuk pil (filter). false: sudut kotak seperti kolom form */
  pill?: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  // Posisi daftar: ke atas bila ruang di bawah sempit (mis. tertutup bar tombol bawah di HP)
  const [place, setPlace] = useState({ up: false, max: 288 });
  const found = options.findIndex((o) => o.value === value);
  const empty = found < 0 && placeholder !== undefined;
  const selectedIndex = Math.max(0, found);
  const [active, setActive] = useState(selectedIndex);

  // Klik di luar menutup daftar
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const openList = () => {
    const rect = root.current?.getBoundingClientRect();
    if (rect) {
      const bottomBar = window.innerWidth < 1024 ? 104 : 16; // bar "Lanjut" menempel di bawah layar HP
      const below = window.innerHeight - rect.bottom - bottomBar - 8;
      const above = rect.top - 88 - 8; // di bawah navbar
      const up = below < 220 && above > below;
      setPlace({ up, max: Math.max(160, Math.min(288, up ? above : below)) });
    }
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(options.length - 1, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      <span id={`${id}-label`} className="sr-only">
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-darker/15 ${pill ? "rounded-full" : "rounded-lg"} border ${pill ? "bg-card" : "bg-muted/60"} pr-3.5 pl-4 text-small font-medium text-ink transition-[border-color,box-shadow] duration-200 ${
          invalid
            ? "border-2 border-destructive bg-destructive-subtle/30"
            : valid
              ? "border-2 border-primary-darker"
              : open
              ? "border-primary-darker shadow-md"
              : "border-border hover:bg-muted"
        }`}
        aria-invalid={invalid || undefined}
      >
        <span id={`${id}-value`} className={`truncate ${empty ? "font-normal text-muted-foreground" : ""}`}>
          {empty ? placeholder : options[selectedIndex].label}
        </span>
        {valid && (
          <span className="ml-auto flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-darker text-white" aria-hidden>
            <Check size={13} strokeWidth={3} />
          </span>
        )}
        <ChevronDown
          size={18}
          strokeWidth={1.75}
          aria-hidden
          className={`shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-labelledby={`${id}-label`}
          style={{ maxHeight: place.max }}
          className={`absolute right-0 left-0 z-30 ${place.up ? "bottom-full mb-2" : "top-full mt-2"} overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-1.5 shadow-lg [scrollbar-color:var(--color-border)_transparent] [scrollbar-width:thin]`}
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-darker/15 rounded-xl px-3 text-small ${
                  i === active ? "bg-primary-subtle" : ""
                } ${selected ? "font-semibold text-ink" : "font-medium text-ink"}`}
              >
                {o.label}
                {selected && (
                  <Check
                    size={16}
                    strokeWidth={2.25}
                    aria-hidden
                    className="shrink-0 text-primary-darker"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
