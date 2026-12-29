import {
  ageOf, genderOf, PRODUCTS, typeOf,
  type GenderSlug, type Product, type SeasonSlug,
} from "@/mock/data";

export type SortKey = "new" | "popular" | "cheap" | "expensive";
export const SORTS: SortKey[] = ["new", "popular", "cheap", "expensive"];

export interface CatalogFilters {
  gender?: GenderSlug;
  age?: string;
  season?: SeasonSlug;
  type?: string;
  price?: "free" | "paid";
  q?: string;
}

/** /catalog?gender=female&season=winter */
export function catalogUrl(f: CatalogFilters = {}): string {
  const params = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v && params.set(k, String(v)));
  const qs = params.toString();
  return qs ? `/catalog?${qs}` : "/catalog";
}

/** "ko'ylak", "koʻylak", "koylak" — bir xil: tutuq belgilari va katta-kichik harf hisobga olinmaydi */
const norm = (s: string) => s.toLowerCase().replace(/['‘’ʻʼ`´]/g, "");

function matchesQuery(p: Product, q: string) {
  const needle = norm(q.trim());
  if (!needle) return true;
  const hay = norm(
    [p.name, typeOf(p.type)?.name, ageOf(p.age)?.name]
      .flatMap((t) => (t ? Object.values(t) : []))
      .join(" "),
  );
  return needle.split(/\s+/).every((w) => hay.includes(w));
}

export function filterProducts(f: CatalogFilters, list: Product[] = PRODUCTS): Product[] {
  return list.filter(
    (p) =>
      (!f.gender || genderOf(p) === f.gender) &&
      (!f.age || p.age === f.age) &&
      (!f.season || p.seasons.includes(f.season)) &&
      (!f.type || p.type === f.type) &&
      (!f.price || (f.price === "free" ? p.price === 0 : p.price > 0)) &&
      (!f.q || matchesQuery(p, f.q)),
  );
}

export function sortProducts(list: Product[], sort: SortKey): Product[] {
  const out = [...list];
  switch (sort) {
    case "popular":
      return out.sort((a, b) => b.views - a.views);
    case "cheap":
      return out.sort((a, b) => a.price - b.price);
    case "expensive":
      return out.sort((a, b) => b.price - a.price);
    default:
      return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

/** Tavsiyalar (bo'sh holatlar, savatcha): eng ko'p ko'rilganlar, berilganlardan tashqari */
export function recommend(exclude: string[] = [], n = 10): Product[] {
  const skip = new Set(exclude);
  return sortProducts(PRODUCTS.filter((p) => !skip.has(p.id)), "popular").slice(0, n);
}
