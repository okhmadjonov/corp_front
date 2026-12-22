import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { DICTIONARIES, type DictKey } from "./dict";
import { I18nContext, type I18nApi, type TParams } from "./i18n";
import { LANGS, type Lang, type LocalizedText } from "./types";

const STORAGE_KEY = "ds_lang";

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  return LANGS.includes(saved as Lang) ? (saved as Lang) : "uz";
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => setLangState(next), []);

  const t = useCallback(
    (key: DictKey, params?: TParams) => {
      const text = DICTIONARIES[lang][key] ?? key;
      if (!params) return text;
      return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m));
    },
    [lang],
  );

  const pick = useCallback((text: LocalizedText) => text[lang] || text.uz, [lang]);

  const price = useCallback(
    (value: number) =>
      value === 0 ? t("common.free") : `${value.toLocaleString("ru-RU")} ${t("common.sum")}`,
    [t],
  );

  const api = useMemo<I18nApi>(() => ({ lang, setLang, t, pick, price }), [lang, setLang, t, pick, price]);

  return <I18nContext.Provider value={api}>{children}</I18nContext.Provider>;
}
