import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "ds_theme_v2"; // v2: eski saqlangan tanlov e'tiborsiz, hamma yorug' temadan boshlaydi
const listeners = new Set<() => void>();

/** Saqlangan tanlov, bo'lmasa — yorug' (day) tema */
function initial(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // localStorage yopiq bo'lishi mumkin
  }
  return "light";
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
