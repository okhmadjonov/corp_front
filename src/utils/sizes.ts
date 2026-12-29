import { genderOf, type Product } from "@/mock/data";

/** "42–56" → [42, 44, …, 56]; bolalar bo'yi "104–146" → 6 sm qadam. Tushunarsiz bo'lsa — bo'sh */
export function sizeSteps(range: string): number[] {
  const m = range.match(/(\d+)\s*[–-]\s*(\d+)/);
  if (!m) return [];
  const a = Number(m[1]);
  const b = Number(m[2]);
  const step = b > 66 ? 6 : 2;
  if (b <= a || (b - a) % step !== 0 || (b - a) / step > 12) return [];
  return Array.from({ length: (b - a) / step + 1 }, (_, i) => a + i * step);
}

export type FitBy = "bust" | "height";

/** Kalkulyator faqat "42–56" / "104–146" kabi raqamli oraliqda ishlaydi ("S–XL", bo'sh — yo'q) */
export function canSuggest(p: Product): boolean {
  const m = p.sizeRange.match(/(\d+)\s*[–-]\s*(\d+)/);
  return m !== null && Number(m[2]) > Number(m[1]);
}

/** Bolalar lekalolari bo'y bo'yicha, kattalarniki — ko'krak aylanasi bo'yicha */
export function fitBy(p: Product): FitBy {
  return genderOf(p) === "kids" ? "height" : "bust";
}

export interface FitResult {
  size: number;
  inRange: boolean;
}

/**
 * Taxminiy o'lcham. Kattalar: ko'krak / 2, juft songa yaxlitlanadi (94–97 sm → 48).
 * Bolalar: bo'ydan katta yoki teng eng yaqin o'lcham (6 sm qadam), bola o'sadi.
 */
export function suggestSize(p: Product, value: number): FitResult | null {
  const m = p.sizeRange.match(/(\d+)\s*[–-]\s*(\d+)/);
  const a = m ? Number(m[1]) : NaN;
  const b = m ? Number(m[2]) : NaN;
  if (fitBy(p) === "bust") {
    if (!(value >= 60 && value <= 170)) return null;
    const size = 2 * Math.round(value / 4);
    return { size, inRange: size >= a && size <= b };
  }
  if (!(value >= 45 && value <= 190)) return null;
  const steps = sizeSteps(p.sizeRange);
  const size = steps.find((s) => s >= value) ?? (Number.isFinite(a) ? a + Math.ceil((value - a) / 6) * 6 : Math.ceil(value / 6) * 6);
  return { size, inRange: size >= a && size <= b };
}
