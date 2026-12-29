import { ageOf, PRODUCTS, type Product, type SeasonSlug } from "@/mock/data";

/**
 * Tanlangan to'plamlar — mavsum / kiyim turi / yosh bo'yicha filtr, shuning uchun
 * live rejimda ham admin to'ldirgan lekalolardan o'zi yig'iladi.
 * Matnlar: dict'dagi `coll.<slug>.title` / `coll.<slug>.text`.
 */
export interface Collection {
  slug: "summer-light" | "winter-wardrobe" | "school" | "beginners";
  seasons?: SeasonSlug[];
  types?: string[];
  /**
   * Yosh oralig'i oylarda [dan, gacha]: kategoriya shu oraliqqa tegsa kiradi.
   * Slug emas — live'da yosh kategoriyasi slug'i backend id'si (GUID), oylar esa ikkala rejimda bor.
   */
  ageMonths?: [number, number];
  /** tekinlar birinchi turadi (boshlovchilar uchun) */
  freeFirst?: boolean;
}

/** Tikish oson turlar: kam bo'lak, murakkab yoqa/yeng yo'q */
export const EASY_TYPES = ["tshirt", "skirt", "pants", "hoodie"];

export const COLLECTIONS: Collection[] = [
  { slug: "beginners", types: EASY_TYPES, freeFirst: true },
  { slug: "summer-light", seasons: ["summer"], types: ["dress", "tshirt", "blouse", "skirt", "shirt"] },
  { slug: "winter-wardrobe", seasons: ["winter"], types: ["coat", "jacket", "sweater", "hoodie", "suit"] },
  // 6–18 yosh: "3–7", "7–12" va o'smirlar
  { slug: "school", ageMonths: [72, 216], types: ["shirt", "pants", "dress", "skirt", "blouse", "suit", "sweater"] },
];

function overlaps(age: string, [from, to]: [number, number]) {
  const a = ageOf(age);
  return a !== undefined && a.maxMonths > from && a.minMonths < to;
}

export function findCollection(slug: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.slug === slug);
}

export function collectionProducts(c: Collection, list: Product[] = PRODUCTS): Product[] {
  const out = list.filter(
    (p) =>
      (!c.seasons || p.seasons.some((s) => c.seasons!.includes(s))) &&
      (!c.types || c.types.includes(p.type)) &&
      (!c.ageMonths || overlaps(p.age, c.ageMonths)),
  );
  return out.sort((a, b) => (c.freeFirst ? Number(a.price > 0) - Number(b.price > 0) : 0) || b.views - a.views);
}
