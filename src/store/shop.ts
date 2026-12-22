import { createContext, useContext } from "react";

export interface DemoUser {
  phone: string; // 998XXXXXXXXX
  fullName: string;
}

export type OrderStatus = "Pending" | "Paid" | "Cancelled";

export interface Order {
  number: number;
  items: { productId: string; price: number }[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface Purchase {
  productId: string;
  source: "Free" | "Order";
  createdAt: string;
}

export interface ShopState {
  user: DemoUser | null;
  cart: string[];
  favorites: string[];
  purchases: Purchase[];
  orders: Order[];
}

export interface ShopApi extends ShopState {
  login: (user: DemoUser) => void;
  logout: () => void;
  updateName: (fullName: string) => void;
  toggleFavorite: (productId: string) => boolean; // true = qo'shildi
  addToCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  /** Tekin lekalo: savatsiz to'g'ridan-to'g'ri Purchase (Source = Free) */
  getFree: (productId: string) => void;
  /** Savatdan Pending buyurtma yaratadi, raqamini qaytaradi */
  checkout: () => number;
  /** Demo: admin o'rniga buyurtmani Paid qilish -> Purchase (Source = Order) */
  markPaid: (orderNumber: number) => void;
  isOwned: (productId: string) => boolean;
  inCart: (productId: string) => boolean;
  isFavorite: (productId: string) => boolean;
}

export const ShopContext = createContext<ShopApi | null>(null);

export function useShop(): ShopApi {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop ShopProvider ichida ishlatilishi kerak");
  return ctx;
}
