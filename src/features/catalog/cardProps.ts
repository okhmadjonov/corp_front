import type { ClothesCard, PatternCard } from "@/types/catalog";
import { formatPatternPrice, formatPrice } from "@/utils/format";

/** Katalog kartochkasi uchun bir xil ma'lumot (ro'yxat, bosh sahifa, sevimlilar) */
export function clothesCardProps(c: ClothesCard) {
  return {
    to: `/clothes/${c.slug}`,
    image: c.main_thumb ?? c.main_image,
    title: c.name,
    brand: c.brand,
    meta: `${c.gender.name} · ${c.season.name}`,
    price: c.min_price ? formatPrice(c.min_price) : "Narx ko'rsatilmagan",
    priceMuted: !c.min_price,
  };
}

export function patternCardProps(p: PatternCard) {
  return {
    to: `/patterns/${p.slug}`,
    image: p.preview_thumb ?? p.preview_image,
    title: p.name,
    brand: p.brand,
    meta: `${p.gender.name} · ${p.season.name}`,
    price: formatPatternPrice(p.price),
  };
}
