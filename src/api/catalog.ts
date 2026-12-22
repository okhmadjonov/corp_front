/**
 * Live rejim: katalogni backenddan yuklab, mock/data.ts dagi massivlarni joyida almashtiradi.
 * Shunda sahifalar (filtrlar, qidiruv, saralash) demo bilan bir xil kod orqali ishlaydi.
 * Nomlar 4 tilda kerak (til almashganda qayta so'ramaslik uchun), shuning uchun har til alohida so'raladi.
 */
import { LANGS, type Lang, type LocalizedText } from "@/i18n/types";
import {
  AGE_CATEGORIES,
  CLOTHING_TYPES,
  GENDERS,
  PRODUCTS,
  SEASONS,
  setNewIds,
  type AgeCategory,
  type ClothingType,
  type Gender,
  type GenderSlug,
  type Product,
  type ProductFile,
  type Season,
  type SeasonSlug,
} from "@/mock/data";
import { fetchAll, http } from "./http";
import { fileUrl } from "./mode";

// --- backend javoblari (docs/API.md) ---

export interface AgeCategoryVm {
  id: string;
  genderId: string;
  name: string;
  minAgeMonths: number | null;
  maxAgeMonths: number | null;
}
interface GenderVm {
  id: string;
  key: GenderSlug;
  name: string;
  ageCategories: AgeCategoryVm[];
}
interface SeasonVm {
  id: string;
  key: SeasonSlug;
  name: string;
}
interface ClothingTypeVm {
  id: string;
  slug: string;
  name: string;
}
export interface ProductCardVm {
  id: string;
  slug: string;
  name: string;
  price: number;
  isFree: boolean;
  sizeRange: string | null;
  imageUrl: string | null;
  thumbnailUrl: string | null;
  gender: { id: string; key: GenderSlug; name: string };
  ageCategory: AgeCategoryVm;
  clothingType: ClothingTypeVm;
  seasons: SeasonVm[];
  viewsCount: number;
  isNew: boolean;
  createdAt: string;
}
export interface FileVm {
  id: string;
  originalName: string;
  fileType: "Pdf" | "Image";
  sizeBytes: number;
}
interface ProductDetailVm extends ProductCardVm {
  description: string | null;
  images: { url: string; thumbnailUrl: string; isMain: boolean }[];
  files: FileVm[];
}

const NO_LIMIT_MONTHS = 99 * 12;

const sameText = (value: string): LocalizedText => ({ uz: value, "uz-Cyrl": value, ru: value, en: value });

/** Bir xil id'li elementlarning har tildagi nomini bitta LocalizedText ga yig'ish */
function names<T extends { id: string; name: string }>(byLang: Record<Lang, T[]>): Map<string, LocalizedText> {
  const out = new Map<string, LocalizedText>();
  for (const lang of LANGS) {
    for (const item of byLang[lang]) {
      const text = out.get(item.id) ?? sameText(item.name);
      text[lang] = item.name;
      out.set(item.id, text);
    }
  }
  return out;
}

function replace<T>(target: T[], items: T[]) {
  target.splice(0, target.length, ...items);
}

async function perLang<T>(load: (lang: Lang) => Promise<T>): Promise<Record<Lang, T>> {
  const values = await Promise.all(LANGS.map(load));
  return Object.fromEntries(LANGS.map((lang, i) => [lang, values[i]])) as Record<Lang, T>;
}

const get = <T,>(url: string, lang: Lang) =>
  http.get<T>(url, { headers: { "Accept-Language": lang } }).then((r) => r.data);

export const toFile = (f: FileVm): ProductFile => ({
  id: f.id,
  name: f.originalName,
  type: f.fileType,
  pages: 0,
  sizeKb: Math.max(1, Math.round(f.sizeBytes / 1024)),
});

export async function loadLiveCatalog(): Promise<void> {
  const [genders, seasons, types, products] = await Promise.all([
    perLang((l) => get<GenderVm[]>("/genders", l)),
    perLang((l) => get<SeasonVm[]>("/seasons", l)),
    perLang((l) => get<ClothingTypeVm[]>("/clothing-types", l)),
    perLang((l) => fetchAll<ProductCardVm>("/products", { sort: "new" }, l)),
  ]);

  // rasmlar backendda yo'q (jins va fasllar o'zgarmas) — demo'dagisi slug bo'yicha qoladi
  const genderImage = new Map(GENDERS.map((g) => [g.slug, g.image]));
  const seasonImage = new Map(SEASONS.map((s) => [s.slug, s.image]));

  const genderNames = names(genders);
  const genderKey = new Map(genders.uz.map((g) => [g.id, g.key]));
  const ageNames = names(perLangFlat(genders));
  const productNames = names(products);
  const typeNames = names(types);
  const seasonNames = names(seasons);

  const nextGenders: Gender[] = genders.uz.map((g) => ({
    slug: g.key,
    name: genderNames.get(g.id)!,
    image: genderImage.get(g.key) ?? "",
  }));

  const toAge = (a: AgeCategoryVm): AgeCategory => ({
    slug: a.id,
    gender: genderKey.get(a.genderId) ?? "female",
    name: ageNames.get(a.id) ?? sameText(a.name),
    minMonths: a.minAgeMonths ?? 0,
    maxMonths: a.maxAgeMonths ?? NO_LIMIT_MONTHS,
  });
  const nextAges = genders.uz.flatMap((g) => g.ageCategories.map(toAge));

  const nextSeasons: Season[] = seasons.uz.map((s) => ({
    slug: s.key,
    name: seasonNames.get(s.id)!,
    image: seasonImage.get(s.key) ?? "",
  }));

  const nextTypes: ClothingType[] = types.uz.map((t) => ({ slug: t.slug, name: typeNames.get(t.id)! }));

  const nextProducts: Product[] = products.uz.map((c) => {
    // kartochkadagi kategoriya ro'yxatda bo'lmasa ham sahifa yiqilmasin
    if (!nextAges.some((a) => a.slug === c.ageCategory.id)) nextAges.push(toAge(c.ageCategory));
    if (!nextTypes.some((t) => t.slug === c.clothingType.slug))
      nextTypes.push({ slug: c.clothingType.slug, name: sameText(c.clothingType.name) });
    return {
      id: c.id,
      slug: c.slug,
      name: productNames.get(c.id)!,
      description: sameText(""),
      price: c.price,
      sizeRange: c.sizeRange ?? "",
      age: c.ageCategory.id,
      type: c.clothingType.slug,
      seasons: c.seasons.map((s) => s.key),
      images: [fileUrl(c.imageUrl)],
      files: [],
      views: c.viewsCount,
      createdAt: c.createdAt,
    };
  });

  replace(GENDERS, nextGenders);
  replace(AGE_CATEGORIES, nextAges);
  replace(SEASONS, nextSeasons);
  replace(CLOTHING_TYPES, nextTypes);
  replace(PRODUCTS, nextProducts);
  setNewIds(products.uz.filter((c) => c.isNew).map((c) => c.id));
}

function perLangFlat(genders: Record<Lang, GenderVm[]>): Record<Lang, AgeCategoryVm[]> {
  return Object.fromEntries(LANGS.map((l) => [l, genders[l].flatMap((g) => g.ageCategories)])) as Record<
    Lang,
    AgeCategoryVm[]
  >;
}

// --- mahsulot sahifasi: tavsif, barcha rasmlar va fayllar ---

/** Brauzer sessiyasida birinchi ochilganda ko'rishlar soni oshadi; til almashganda yoki yangilanganda oshmaydi */
const VIEWED_KEY = "ds_viewed";
const viewed = new Set<string>(JSON.parse(sessionStorage.getItem(VIEWED_KEY) ?? "[]") as string[]);

export interface ProductDetailPatch {
  description: LocalizedText;
  images: string[];
  files: ProductFile[];
  views: number;
}

export async function fetchProductDetail(slug: string, lang: Lang): Promise<ProductDetailPatch> {
  const view = !viewed.has(slug);
  viewed.add(slug);
  sessionStorage.setItem(VIEWED_KEY, JSON.stringify([...viewed]));
  const d = await get<ProductDetailVm>(`/products/${encodeURIComponent(slug)}?view=${view}`, lang);
  const images = [...d.images].sort((a, b) => Number(b.isMain) - Number(a.isMain)).map((i) => fileUrl(i.url));
  return {
    description: sameText(d.description ?? ""),
    images: images.length ? images : [fileUrl(d.imageUrl)],
    files: d.files.map(toFile),
    views: d.viewsCount,
  };
}
