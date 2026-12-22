import type { ReactNode } from "react";
import { isDemo } from "@/api/mode";
import { DemoShopProvider } from "./DemoShopProvider";
import { LiveShopProvider } from "./LiveShopProvider";
import type { ShopState } from "./shop";

/** Rejimga qarab: live — backend, demo — localStorage (main.tsx boot'da aniqlanadi) */
export function ShopProvider({ initial, children }: { initial: ShopState | null; children: ReactNode }) {
  if (isDemo() || !initial) return <DemoShopProvider>{children}</DemoShopProvider>;
  return <LiveShopProvider initial={initial}>{children}</LiveShopProvider>;
}
