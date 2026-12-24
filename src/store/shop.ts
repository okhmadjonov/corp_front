import { createContext, useContext } from "react";

export interface ShopUser {
  phone: string; // 998XXXXXXXXX
  fullName: string;
}

export type OrderStatus = "Pending" | "Paid" | "Cancelled" | "Failed";

export interface OrderItem {
  productId: string;
  price: number;
  /** live: lekalo keyin o'chirilsa ham ko'rinishi uchun */
  name?: string;
  slug?: string | null;
  image?: string;
}

export interface Order {
  /** live: backend id (bekor qilish uchun) */
  id?: string;
  number: number;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface PurchaseFile {
  id: string;
  name: string;
  type: "Pdf" | "Image";
  sizeKb: number;
}

export interface Purchase {
  productId: string;
  source: "Free" | "Order" | "AdminGrant";
  createdAt: string;
  /** live: backenddan (lekalo saytdan olib tashlansa ham xaridda qoladi) */
  name?: string;
  slug?: string | null;
  image?: string;
  files?: PurchaseFile[];
}

export interface ShopState {
  user: ShopUser | null;
  cart: string[];
  favorites: string[];
  purchases: Purchase[];
  orders: Order[];
}

/**
 * Savat, sevimlilar, xaridlar va kirish. Ikki xil amalga oshirilgan:
 * DemoShopProvider (localStorage, istalgan raqam/parol) va LiveShopProvider (backend).
 * Xato bo'lsa amallar ApiError tashlaydi.
 */
export interface ShopApi extends ShopState {
  signIn: (phone: string, password: string) => Promise<ShopUser>;
  signUp: (phone: string, password: string, fullName: string) => Promise<ShopUser>;
  logout: () => Promise<void>;
  updateName: (fullName: string) => Promise<void>;
  toggleFavorite: (productId: string) => Promise<boolean>; // true = qo'shildi
  addToCart: (productId: string) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  /** Tekin lekalo: savatsiz to'g'ridan-to'g'ri Purchase (Source = Free) */
  getFree: (productId: string) => Promise<void>;
  /** Savatdan Pending buyurtma yaratadi, raqamini qaytaradi */
  checkout: () => Promise<number>;
  /** Faqat "To'lov kutilmoqda" buyurtmani bekor qilish */
  cancelOrder: (orderNumber: number) => Promise<void>;
  /** Parolni almashtirish (live: boshqa qurilmalardagi sessiyalar yopiladi) */
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  /** Faqat demo: admin o'rniga buyurtmani Paid qilish -> Purchase (Source = Order) */
  markPaid?: (orderNumber: number) => void;
  /** Xarid qilingan lekalo fayllarini yuklab olish (fileId berilmasa — hammasi). Demo'da false qaytaradi */
  download: (productId: string, fileId?: string) => Promise<boolean>;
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
