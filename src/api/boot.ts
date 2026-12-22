import type { ShopState } from "@/store/shop";
import { restoreLiveSession } from "@/store/liveAccount";
import { loadLiveCatalog } from "./catalog";
import { detectMode, setMode } from "./mode";

/**
 * Sahifa ochilishida (render'dan oldin): backend bormi — katalog va sessiyani yuklaymiz.
 * Biror narsa o'xshamasa demo rejimga o'tamiz (soxta katalog bilan sayt baribir ishlaydi).
 */
export async function boot(): Promise<ShopState | null> {
  if ((await detectMode()) === "demo") return null;
  try {
    const [, session] = await Promise.all([loadLiveCatalog(), restoreLiveSession()]);
    return session;
  } catch (e) {
    console.warn("Backend ma'lumotini yuklab bo'lmadi, demo rejim", e);
    setMode("demo");
    return null;
  }
}
