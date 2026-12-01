/** Kirish/ro'yxatdan o'tish sahifasiga qayerdan va nima uchun kelingan */
export interface AuthState {
  from?: { pathname: string; search?: string; hash?: string };
  reason?: "favorites";
}

/** Kirgandan keyin qaytiladigan manzil */
export function redirectTarget(state: AuthState | null): string {
  const from = state?.from;
  return from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/";
}

/** Nega kirish so'ralayotgani (foydalanuvchiga tushuntirish) */
export function authReason(state: AuthState | null): string | null {
  if (state?.reason === "favorites") return "Sevimlilarga qo'shish uchun akkauntingizga kiring.";
  const path = state?.from?.pathname ?? "";
  if (/^\/(clothes|patterns)\/.+/.test(path)) return "Mahsulot sahifasini ko'rish uchun akkauntingizga kiring.";
  if (path === "/favorites") return "Sevimlilarni ko'rish uchun akkauntingizga kiring.";
  if (path === "/profile") return "Profilni ko'rish uchun akkauntingizga kiring.";
  return null;
}
