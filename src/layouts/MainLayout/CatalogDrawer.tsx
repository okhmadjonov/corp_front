import { useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronDown, FiPhone } from "react-icons/fi";
import { Drawer } from "@/components/Drawer/Drawer";
import { useI18n } from "@/i18n/i18n";
import { LANG_LABELS, LANGS } from "@/i18n/types";
import { AGE_CATEGORIES, GENDERS, SEASONS, type GenderSlug } from "@/mock/data";
import { catalogUrl } from "@/utils/catalog";
import { SUPPORT_PHONE, SUPPORT_TEL } from "@/utils/site";
import styles from "./CatalogDrawer.module.scss";

/** Telefondagi menyu: jinslar (ochiladigan), fasllar, til */
export function CatalogDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, pick, lang, setLang } = useI18n();
  const [expanded, setExpanded] = useState<GenderSlug | null>("female");

  return (
    <Drawer open={open} onClose={onClose} title={t("header.catalog")} side="left">
      <ul className={styles.list}>
        {GENDERS.map((g) => {
          const isOpen = expanded === g.slug;
          return (
            <li key={g.slug}>
              <button
                type="button"
                className={styles.row}
                onClick={() => setExpanded(isOpen ? null : g.slug)}
                aria-expanded={isOpen}
              >
                <img src={g.image.replace("w=700", "w=96")} alt="" />
                <span>{pick(g.name)}</span>
                <FiChevronDown className={isOpen ? styles.rotated : undefined} aria-hidden="true" />
              </button>
              {isOpen && (
                <ul className={styles.sub}>
                  <li>
                    <Link to={catalogUrl({ gender: g.slug })} onClick={onClose} className={styles.subAll}>
                      {t("menu.allOf", { name: pick(g.name) })}
                    </Link>
                  </li>
                  {AGE_CATEGORIES.filter((a) => a.gender === g.slug).map((a) => (
                    <li key={a.slug}>
                      <Link to={catalogUrl({ gender: g.slug, age: a.slug })} onClick={onClose}>
                        {pick(a.name)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <h3 className={styles.heading}>{t("menu.seasons")}</h3>
      <div className={styles.chips}>
        {SEASONS.map((s) => (
          <Link key={s.slug} to={catalogUrl({ season: s.slug })} onClick={onClose}>
            {pick(s.name)}
          </Link>
        ))}
        <Link to={catalogUrl({ price: "free" })} onClick={onClose} className={styles.chipAccent}>
          {t("header.freePatterns")}
        </Link>
      </div>

      <h3 className={styles.heading}>{t("common.lang")}</h3>
      <div className={styles.chips}>
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            className={l === lang ? styles.chipActive : undefined}
            onClick={() => setLang(l)}
          >
            {LANG_LABELS[l].name}
          </button>
        ))}
      </div>

      <a className={styles.phone} href={SUPPORT_TEL}>
        <FiPhone aria-hidden="true" /> {SUPPORT_PHONE}
      </a>
    </Drawer>
  );
}
