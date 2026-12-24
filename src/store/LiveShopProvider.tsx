import { useEffect, useMemo, useState, type ReactNode } from "react";
import { currentLang, http, SESSION_EXPIRED, setAccessToken } from "@/api/http";
import {
  GUEST_KEY,
  loadAccount,
  syncGuest,
  toOrder,
  toPurchase,
  toUser,
  type AuthResultVm,
  type CardRef,
  type CurrentUserVm,
  type MyPurchaseVm,
  type OrderVm,
} from "./liveAccount";
import { ShopContext, type ShopApi, type ShopState } from "./shop";

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Live rejim: hamma amallar backend orqali */
export function LiveShopProvider({ initial, children }: { initial: ShopState; children: ReactNode }) {
  const [state, setState] = useState<ShopState>(initial);

  // mehmon savati brauzerda saqlanadi
  useEffect(() => {
    if (!state.user) localStorage.setItem(GUEST_KEY, JSON.stringify({ cart: state.cart, favorites: state.favorites }));
  }, [state.user, state.cart, state.favorites]);

  // refresh ham o'tmasa — chiqib ketgan hisoblanadi
  useEffect(() => {
    const onExpired = () => setState((s) => (s.user ? { user: null, cart: [], favorites: [], purchases: [], orders: [] } : s));
    window.addEventListener(SESSION_EXPIRED, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired);
  }, []);

  const api = useMemo<ShopApi>(() => {
    const owned = new Set(state.purchases.map((p) => p.productId));
    const cart = new Set(state.cart);
    const favs = new Set(state.favorites);
    const loggedIn = state.user !== null;

    const afterAuth = async (result: AuthResultVm) => {
      setAccessToken(result.accessToken);
      const user = toUser(result.user);
      await syncGuest();
      setState(await loadAccount(user));
      return user;
    };

    const downloadFile = async (id: string, name: string) => {
      const { data } = await http.get<Blob>(`/downloads/${id}`, { responseType: "blob" });
      saveBlob(data, name);
    };

    return {
      ...state,
      signIn: async (phone, password) => {
        const { data } = await http.post<AuthResultVm>("/auth/login", { phoneNumber: `998${phone}`, password });
        return afterAuth(data);
      },
      signUp: async (phone, password, fullName) => {
        const { data } = await http.post<AuthResultVm>("/auth/register", {
          phoneNumber: `998${phone}`,
          password,
          fullName,
          preferredLanguage: currentLang(),
        });
        return afterAuth(data);
      },
      logout: async () => {
        await http.post("/auth/logout").catch(() => undefined);
        setAccessToken(null);
        localStorage.removeItem(GUEST_KEY);
        setState({ user: null, cart: [], favorites: [], purchases: [], orders: [] });
      },
      updateName: async (fullName) => {
        const { data } = await http.put<CurrentUserVm>("/auth/me", { fullName, preferredLanguage: currentLang() });
        setState((s) => ({ ...s, user: toUser(data) }));
      },
      toggleFavorite: async (id) => {
        const adding = !favs.has(id);
        if (loggedIn) await (adding ? http.post(`/favorites/${id}`) : http.delete(`/favorites/${id}`));
        setState((s) => ({
          ...s,
          favorites: adding ? [id, ...s.favorites.filter((f) => f !== id)] : s.favorites.filter((f) => f !== id),
        }));
        return adding;
      },
      addToCart: async (id) => {
        if (loggedIn) {
          const { data } = await http.post<{ items: CardRef[] }>(`/cart/${id}`);
          setState((s) => ({ ...s, cart: data.items.map((p) => p.id) }));
        } else {
          setState((s) => (s.cart.includes(id) ? s : { ...s, cart: [...s.cart, id] }));
        }
      },
      removeFromCart: async (id) => {
        if (loggedIn) {
          const { data } = await http.delete<{ items: CardRef[] }>(`/cart/${id}`);
          setState((s) => ({ ...s, cart: data.items.map((p) => p.id) }));
        } else {
          setState((s) => ({ ...s, cart: s.cart.filter((c) => c !== id) }));
        }
      },
      getFree: async (id) => {
        const { data } = await http.post<MyPurchaseVm>(`/purchases/free/${id}`);
        const purchase = toPurchase(data);
        setState((s) => ({ ...s, purchases: [purchase, ...s.purchases.filter((p) => p.productId !== id)] }));
      },
      checkout: async () => {
        const { data } = await http.post<OrderVm>("/orders/checkout");
        setState((s) => ({ ...s, cart: [], orders: [toOrder(data), ...s.orders] }));
        return data.number;
      },
      cancelOrder: async (orderNumber) => {
        const order = state.orders.find((o) => o.number === orderNumber);
        if (!order?.id) return;
        const { data } = await http.post<OrderVm>(`/orders/${order.id}/cancel`);
        const updated = toOrder(data);
        setState((s) => ({ ...s, orders: s.orders.map((o) => (o.number === orderNumber ? updated : o)) }));
      },
      changePassword: async (currentPassword, newPassword) => {
        await http.post("/auth/change-password", { currentPassword, newPassword });
      },
      download: async (productId, fileId) => {
        let purchase = state.purchases.find((p) => p.productId === productId);
        if (!purchase?.files) {
          const { data } = await http.get<MyPurchaseVm[]>("/purchases");
          const purchases = data.map(toPurchase);
          setState((s) => ({ ...s, purchases }));
          purchase = purchases.find((p) => p.productId === productId);
        }
        const files = (purchase?.files ?? []).filter((f) => !fileId || f.id === fileId);
        for (const f of files) await downloadFile(f.id, f.name);
        return files.length > 0;
      },
      isOwned: (id) => owned.has(id),
      inCart: (id) => cart.has(id),
      isFavorite: (id) => favs.has(id),
    };
  }, [state]);

  return <ShopContext.Provider value={api}>{children}</ShopContext.Provider>;
}
