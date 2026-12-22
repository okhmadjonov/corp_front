import { useEffect, useRef, useState } from "react";
import { FiCheck, FiChevronDown, FiGlobe } from "react-icons/fi";
import { useI18n } from "@/i18n/i18n";
import { LANG_LABELS, LANGS } from "@/i18n/types";
import styles from "./Header.module.scss";

export function LangSwitcher() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={styles.lang} ref={ref}>
      <button
        type="button"
        className={styles.langBtn}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("common.lang")}
      >
        <FiGlobe aria-hidden="true" />
        {LANG_LABELS[lang].name}
        <FiChevronDown aria-hidden="true" />
      </button>
      {open && (
        <ul className={styles.langMenu} role="menu">
          {LANGS.map((l) => (
            <li key={l}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l === lang}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
              >
                {LANG_LABELS[l].name}
                {l === lang && <FiCheck aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
