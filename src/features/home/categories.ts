import type { GenderKey } from "./useGenderLink";

/** Bosh sahifa lentasining bo'limi: jins bo'yicha kiyimlar yoki andozalar */
export type FeedCategory = GenderKey | "patterns";

export const CATEGORY_TITLES: Record<FeedCategory, string> = {
  women: "Ayollar uchun",
  men: "Erkaklar uchun",
  kids: "Bolalar uchun",
  patterns: "Andozalar",
};
