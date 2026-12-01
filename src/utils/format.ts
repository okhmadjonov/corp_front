export function formatPrice(value: string | number): string {
  return `${Number(value).toLocaleString("ru-RU")} so'm`;
}

/** Pattern narxi: 0 bo'lsa "Bepul" */
export function formatPatternPrice(value: string | number): string {
  return Number(value) === 0 ? "Bepul" : formatPrice(value);
}

export function formatNumber(value: number): string {
  return value.toLocaleString("ru-RU");
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ru-RU");
}

/** Variantlar narxlari oralig'i: "120 000 – 180 000 so'm" */
export function formatPriceRange(prices: (string | number)[]): string | null {
  if (prices.length === 0) return null;
  const nums = prices.map(Number);
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  return min === max ? formatPrice(min) : `${formatNumber(min)} – ${formatNumber(max)} so'm`;
}
