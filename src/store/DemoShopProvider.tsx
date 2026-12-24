import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ApiError } from "@/api/errors";
import { findProduct } from "@/mock/data";
import { ShopContext, type ShopApi, type ShopState } from "./shop";

const STORAGE_KEY = "ds_shop_demo";
const FIRST_ORDER = 1001; // backend'dagi order_numbers sequence kabi

const EMPTY: ShopState = { user: null, cart: [], favorites: [], purchases: [], orders: [] };

function load(): ShopState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<ShopState>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

const now = () => new Date().toISOString();
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/** Demo rejim (backend yo'q): istalgan raqam/parol bilan kirish, hamma narsa localStorage'da */
export function DemoShopProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ShopState>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const api = useMemo<ShopApi>(() => {
    const owned = new Set(state.purchases.map((p) => p.productId));
    const cart = new Set(state.cart);
    const favs = new Set(state.favorites);

    return {
      ...state,
      signIn: async (phone) => {
        await wait(400);
        const user = { phone: `998${phone}`, fullName: state.user?.fullName ?? "D&S Mijoz" };
        setState((s) => ({ ...s, user }));
        return user;
      },
      signUp: async (phone, _password, fullName) => {
        await wait(400);
        const user = { phone: `998${phone}`, fullName };
        setState((s) => ({ ...s, user }));
        return user;
      },
      logout: async () => setState((s) => ({ ...s, user: null })),
      updateName: async (fullName) => setState((s) => (s.user ? { ...s, user: { ...s.user, fullName } } : s)),
      toggleFavorite: async (id) => {
        const adding = !favs.has(id);
        setState((s) => ({
          ...s,
          favorites: adding ? [id, ...s.favorites.filter((f) => f !== id)] : s.favorites.filter((f) => f !== id),
        }));
        return adding;
      },
      addToCart: async (id) =>
        setState((s) => (s.cart.includes(id) || owned.has(id) ? s : { ...s, cart: [...s.cart, id] })),
      removeFromCart: async (id) => setState((s) => ({ ...s, cart: s.cart.filter((c) => c !== id) })),
      getFree: async (id) =>
        setState((s) =>
          s.purchases.some((p) => p.productId === id)
            ? s
            : { ...s, purchases: [{ productId: id, source: "Free", createdAt: now() }, ...s.purchases] },
        ),
      checkout: async () => {
        const number = Math.max(FIRST_ORDER - 1, ...state.orders.map((o) => o.number)) + 1;
        const items = state.cart
          .map((id) => findProduct(id))
          .filter((p) => p !== undefined)
          .map((p) => ({ productId: p.id, price: p.price }));
        const total = items.reduce((sum, i) => sum + i.price, 0);
        setState((s) => ({
          ...s,
          cart: [],
          orders: [{ number, items, total, status: "Pending", createdAt: now() }, ...s.orders],
        }));
        return number;
      },
      cancelOrder: async (orderNumber) => {
        await wait(300);
        setState((s) => ({
          ...s,
          orders: s.orders.map((o) => (o.number === orderNumber && o.status === "Pending" ? { ...o, status: "Cancelled" } : o)),
        }));
      },
      // demo'da parol saqlanmaydi (istalgan parol bilan kiriladi) — faqat qoidalar tekshiriladi
      changePassword: async (currentPassword, newPassword) => {
        await wait(400);
        if (newPassword === currentPassword) throw new ApiError(400, "Yangi parol eskisidan farq qilsin");
      },
      markPaid: (orderNumber) =>
        setState((s) => {
          const order = s.orders.find((o) => o.number === orderNumber);
          if (!order || order.status !== "Pending") return s;
          const have = new Set(s.purchases.map((p) => p.productId));
          const added = order.items
            .filter((i) => !have.has(i.productId))
            .map((i) => ({ productId: i.productId, source: "Order" as const, createdAt: now() }));
          return {
            ...s,
            orders: s.orders.map((o) => (o.number === orderNumber ? { ...o, status: "Paid" } : o)),
            purchases: [...added, ...s.purchases],
          };
        }),
      download: async () => false,
      isOwned: (id) => owned.has(id),
      inCart: (id) => cart.has(id),
      isFavorite: (id) => favs.has(id),
    };
  }, [state]);

  return <ShopContext.Provider value={api}>{children}</ShopContext.Provider>;
}
