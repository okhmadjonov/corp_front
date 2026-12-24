/** Live rejim: backend javoblari, sessiyani tiklash va mehmon savati (LiveShopProvider uchun) */
import { http, refreshAccessToken, setAccessToken } from "@/api/http";
import { fileUrl } from "@/api/mode";
import type { FileVm } from "@/api/catalog";
import type { Order, OrderStatus, Purchase, ShopState, ShopUser } from "./shop";

// --- backend javoblari (docs/API.md) ---

export interface CurrentUserVm {
  phoneNumber: string;
  fullName: string;
}
export interface AuthResultVm {
  accessToken: string;
  user: CurrentUserVm;
}
export interface CardRef {
  id: string;
}
export interface MyPurchaseVm {
  productId: string;
  slug: string | null;
  name: string;
  thumbnailUrl: string | null;
  source: Purchase["source"];
  purchasedAt: string;
  files: FileVm[];
}
export interface OrderVm {
  id: string;
  number: number;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: { productId: string; slug: string | null; productName: string; price: number; thumbnailUrl: string | null }[];
}

// --- mehmon (kirmagan) savati va sevimlilari brauzerda, kirganda serverga ko'chiriladi ---

export const GUEST_KEY = "ds_shop_guest";
export type Guest = Pick<ShopState, "cart" | "favorites">;

export function loadGuest(): Guest {
  try {
    const raw = JSON.parse(localStorage.getItem(GUEST_KEY) ?? "{}") as Partial<Guest>;
    return { cart: raw.cart ?? [], favorites: raw.favorites ?? [] };
  } catch {
    return { cart: [], favorites: [] };
  }
}

export const guestState = (): ShopState => ({ user: null, purchases: [], orders: [], ...loadGuest() });

export const toUser = (u: CurrentUserVm): ShopUser => ({ phone: u.phoneNumber, fullName: u.fullName });

export const toPurchase = (p: MyPurchaseVm): Purchase => ({
  productId: p.productId,
  source: p.source,
  createdAt: p.purchasedAt,
  name: p.name,
  slug: p.slug,
  image: fileUrl(p.thumbnailUrl),
  files: p.files.map((f) => ({
    id: f.id,
    name: f.originalName,
    type: f.fileType,
    sizeKb: Math.max(1, Math.round(f.sizeBytes / 1024)),
  })),
});

export const toOrder = (o: OrderVm): Order => ({
  id: o.id,
  number: o.number,
  status: o.status,
  total: o.totalAmount,
  createdAt: o.createdAt,
  items: o.items.map((i) => ({
    productId: i.productId,
    price: i.price,
    name: i.productName,
    slug: i.slug,
    image: fileUrl(i.thumbnailUrl),
  })),
});

/** Kirgan foydalanuvchining savati, sevimlilari, xaridlari va buyurtmalari */
export async function loadAccount(user: ShopUser): Promise<ShopState> {
  const [favorites, cart, purchases, orders] = await Promise.all([
    http.get<CardRef[]>("/favorites").then((r) => r.data.map((p) => p.id)),
    http.get<{ items: CardRef[] }>("/cart").then((r) => r.data.items.map((p) => p.id)),
    http.get<MyPurchaseVm[]>("/purchases").then((r) => r.data.map(toPurchase)),
    http.get<{ items: OrderVm[] }>("/orders", { params: { page: 1, size: 100 } }).then((r) => r.data.items.map(toOrder)),
  ]);
  return { user, favorites, cart, purchases, orders };
}

/** Sahifa ochilganda: refresh cookie bo'lsa sessiyani tiklash, aks holda mehmon holati */
export async function restoreLiveSession(): Promise<ShopState> {
  if (!(await refreshAccessToken())) return guestState();
  try {
    const me = await http.get<CurrentUserVm>("/auth/me");
    return await loadAccount(toUser(me.data));
  } catch {
    setAccessToken(null);
    return guestState();
  }
}

/** Mehmon paytida yig'ilganlarni serverga yuborish (tekin/olingan lekalo savatga tushmasa — e'tiborsiz) */
export async function syncGuest() {
  const guest = loadGuest();
  await Promise.allSettled(guest.favorites.map((id) => http.post(`/favorites/${id}`)));
  for (const id of guest.cart) await http.post(`/cart/${id}`).catch(() => undefined);
  localStorage.removeItem(GUEST_KEY);
}

