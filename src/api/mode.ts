/**
 * Ish rejimi:
 * - live — backend (VITE_API_URL) javob beradi: katalog, kirish, savat va xaridlar serverdan;
 * - demo — backend topilmadi (yoki VITE_DEMO=true): soxta katalog (mock/data.ts), istalgan raqam/parol bilan kirish,
 *   savat va xaridlar brauzerda (localStorage).
 * Rejim sahifa ochilganda bir marta aniqlanadi (main.tsx), sessiya davomida o'zgarmaydi.
 */
export type ApiMode = "live" | "demo";

export const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8001").replace(/\/$/, "");

let mode: ApiMode = "demo";

export const getMode = () => mode;
export const isDemo = () => mode === "demo";
/**
 * VITE_DEMO=true: namunaviy katalog ataylab yoqilgan (backendda lekalolar hali to'ldirilmagan).
 * Backend umuman so'ralmaydi. Admin paneldan lekalolar qo'shilgach — .env.production dan olib tashlab, qayta build.
 */
export const isForcedDemo = () => import.meta.env.VITE_DEMO === "true";
/** Live yuklashda xato bo'lsa demo'ga o'tish uchun */
export const setMode = (next: ApiMode) => {
  mode = next;
};

export async function detectMode(timeoutMs = 2500): Promise<ApiMode> {
  if (import.meta.env.VITE_DEMO === "true") return (mode = "demo");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_URL}/health`, { signal: ctrl.signal, cache: "no-store" });
    mode = res.ok ? "live" : "demo";
  } catch {
    mode = "demo";
  } finally {
    clearTimeout(timer);
  }
  return mode;
}

/** Backend'dagi nisbiy rasm manzili ("/static/...") → to'liq URL */
export const fileUrl = (path?: string | null) =>
  !path ? "" : /^(https?:|data:|blob:)/.test(path) ? path : `${API_URL}${path}`;
