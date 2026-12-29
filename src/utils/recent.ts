import { useSyncExternalStore } from "react";
import { findProduct, type Product } from "@/mock/data";

/** Yaqinda ko'rilgan lekalolar — faqat shu brauzerda (localStorage), oxirgi 12 ta slug */
const KEY = "ds.recent";
const MAX = 12;
const listeners = new Set<() => void>();
let cache: string | null = null;

function read(): string {
  if (cache === null) {
    try {
      cache = localStorage.getItem(KEY) ?? "[]";
    } catch {
      cache = "[]";
    }
  }
  return cache;
}

function parse(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function rememberViewed(slug: string) {
  const next = JSON.stringify([slug, ...parse(read()).filter((s) => s !== slug)].slice(0, MAX));
  if (next === cache) return;
  cache = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* xotira to'la yoki yopiq rejim */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Katalogda hali bor lekalolar (o'chirilganlari tushib qoladi); `exclude` — joriy sahifa */
export function useRecentlyViewed(exclude?: string): Product[] {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  return parse(raw)
    .filter((s) => s !== exclude)
    .map((s) => findProduct(s))
    .filter((p): p is Product => p !== undefined);
}
