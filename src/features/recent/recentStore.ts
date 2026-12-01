import { useSyncExternalStore } from "react";

/**
 * "Yaqinda ko'rilganlar" — faqat shu brauzerda (localStorage), serverga yuborilmaydi.
 * Batafsil sahifa ochilganda yoziladi.
 */
export interface RecentItem {
  kind: "clothes" | "patterns";
  id: number;
  slug: string;
  name: string;
  image: string | null;
  /** tayyor matn: "250 000 so'm", "Bepul" yoki null */
  price: string | null;
  meta: string;
}

const KEY = "recently-viewed";
const MAX = 12;
const EMPTY: RecentItem[] = [];

let cache: RecentItem[] | null = null;
const listeners = new Set<() => void>();

function read(): RecentItem[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as RecentItem[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(list: RecentItem[]) {
  cache = list;
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // private rejim — faqat xotirada
  }
  listeners.forEach((l) => l());
}

export const recentlyViewed = {
  add(item: RecentItem) {
    const rest = read().filter((x) => !(x.kind === item.kind && x.id === item.id));
    write([item, ...rest].slice(0, MAX));
  },
  clear() {
    write([]);
  },
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  // boshqa tabdagi o'zgarish
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useRecentlyViewed(): RecentItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
