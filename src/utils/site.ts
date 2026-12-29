export const SUPPORT_PHONE = "871 000 00 00";
export const SUPPORT_TEL = "tel:+998710000000";

/** Ijtimoiy tarmoqlar: .env'da berilmasa — ko'rsatilmaydi (bo'sh "#" havola qoldirmaymiz) */
export const TELEGRAM_URL = (import.meta.env.VITE_TELEGRAM_URL as string | undefined)?.trim() || "";
export const INSTAGRAM_URL = (import.meta.env.VITE_INSTAGRAM_URL as string | undefined)?.trim() || "";

/** Payme/Click belgilari va to'lov matnlari — faqat to'lov ulanganda (VITE_PAYMENTS=true) */
export const PAYMENTS_ON = import.meta.env.VITE_PAYMENTS === "true";
