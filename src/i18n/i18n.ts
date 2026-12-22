import { createContext, useContext } from "react";
import type { DictKey } from "./dict";
import type { Lang, LocalizedText } from "./types";

export type TParams = Record<string, string | number>;

export interface I18nApi {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** t("catalog.results", { n: 12 }) -> "12 ta lekalo" */
  t: (key: DictKey, params?: TParams) => string;
  /** Ma'lumotdagi 4 tilli matndan joriy tildagisini olish */
  pick: (text: LocalizedText) => string;
  /** 0 bo'lsa "Tekin", aks holda "59 000 so'm" */
  price: (value: number) => string;
}

export const I18nContext = createContext<I18nApi | null>(null);

export function useI18n(): I18nApi {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n I18nProvider ichida ishlatilishi kerak");
  return ctx;
}
