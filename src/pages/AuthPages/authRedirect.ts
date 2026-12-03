/** Kirish/ro'yxatdan o'tish sahifasiga qayerdan va nima uchun kelingan */
export interface AuthState {
  from?: { pathname: string; search?: string; hash?: string };
  reason?: "favorites" | "download";
}

/** Kirgandan keyin qaytiladigan manzil */
export function redirectTarget(state: AuthState | null): string {
  const from = state?.from;
  return from ? `${from.pathname}${from.search ?? ""}${from.hash ?? ""}` : "/";
}

/** Nega kirish so'ralayotgani (foydalanuvchiga tushuntirish) */
export function authReason(state: AuthState | null): string | null {
  if (state?.reason === "favorites") return "Sevimlilarga qo'shish uchun akkauntingizga kiring.";
  if (state?.reason === "download") return "Patternni yuklab olish uchun akkauntingizga kiring.";
  const path = state?.from?.pathname ?? "";
  if (path === "/favorites") return "Sevimlilarni ko'rish uchun akkauntingizga kiring.";
  if (path === "/profile") return "Profilni ko'rish uchun akkauntingizga kiring.";
  return null;
}
