import { ChefHat, LayoutGrid, Lightbulb, Megaphone, Scale, UtensilsCrossed, Wallet, type LucideIcon } from "lucide-react";
import { categories } from "../data/mentors";

/** Warna & ikon kategori: dipakai chip filter dan label di kartu mentor supaya seragam. */
export const categoryTone: Record<string, { idle: string; on: string }> = {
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

export const categoryIcons: Record<string, LucideIcon> = {
  semua: LayoutGrid,
  keuangan: Wallet,
  pemasaran: Megaphone,
  menu: UtensilsCrossed,
  operasional: ChefHat,
  legalitas: Scale,
  strategi: Lightbulb,
};

/** Cari id kategori dari labelnya (kartu mentor menerima label). */
export const categoryIdOf = (label: string) => categories.find((c) => c.label === label)?.id;
