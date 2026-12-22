import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "ds_theme";
const listeners = new Set<() => void>();

/** Saqlangan tanlov, bo'lmasa — tizim sozlamasi */
function initial(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // localStorage yopiq bo'lishi mumkin
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

let current: Theme = initial();

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "dark" ? "#120d0f" : "#7b1e3a");
}
apply(current);

export function setTheme(t: Theme) {
  current = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    // e'tiborsiz
  }
  apply(t);
  listeners.forEach((l) => l());
}

export function useTheme() {
  const theme = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
  return { theme, toggle: () => setTheme(theme === "dark" ? "light" : "dark") };
}
