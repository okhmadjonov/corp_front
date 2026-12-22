import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import { SeasonIcon } from "@/components/SeasonIcon/SeasonIcon";
import { useI18n } from "@/i18n/i18n";
import { AGE_CATEGORIES, CLOTHING_TYPES, GENDERS, SEASONS, type GenderSlug } from "@/mock/data";
import { catalogUrl, filterProducts } from "@/utils/catalog";
import styles from "./MegaMenu.module.scss";

/** Katalog tugmasi ostidagi katta menyu: chapda jins, o'ngda yosh / tur / fasl */
export function MegaMenu({ onClose }: { onClose: () => void }) {
  const { t, pick } = useI18n();
  const [active, setActive] = useState<GenderSlug>("female");
  const gender = GENDERS.find((g) => g.slug === active)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ages = AGE_CATEGORIES.filter((a) => a.gender === active);
  const ofGender = filterProducts({ gender: active });
  const types = CLOTHING_TYPES.map((c) => ({ ...c, count: ofGender.filter((p) => p.type === c.slug).length })).filter(
    (c) => c.count > 0,
  );

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div className={styles.panel}>
        <div className={styles.inner}>
          <ul className={styles.genders}>
            {GENDERS.map((g) => (
              <li key={g.slug}>
                <Link
                  to={catalogUrl({ gender: g.slug })}
                  className={g.slug === active ? styles.genderActive : undefined}
                  onMouseEnter={() => setActive(g.slug)}
                  onFocus={() => setActive(g.slug)}
                  onClick={onClose}
                >
                  <img src={g.image.replace("w=700", "w=96")} alt="" />
                  <span>{pick(g.name)}</span>
                  <FiChevronRight aria-hidden="true" />
                </Link>
              </li>
            ))}
            <li>
              <Link to={catalogUrl({ price: "free" })} className={styles.freeLink} onClick={onClose}>
                {t("header.freePatterns")}
              </Link>
            </li>
          </ul>

          <div className={styles.content}>
            <Link to={catalogUrl({ gender: active })} className={styles.allLink} onClick={onClose}>
              {t("menu.allOf", { name: pick(gender.name) })} <FiChevronRight aria-hidden="true" />
            </Link>
            <div className={styles.columns}>
              <div>
                <h3>{t("menu.ageCategories")}</h3>
                <ul>
                  {ages.map((a) => (
                    <li key={a.slug}>
                      <Link to={catalogUrl({ gender: active, age: a.slug })} onClick={onClose}>
                        {pick(a.name)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>{t("menu.types")}</h3>
                <ul>
                  {types.map((c) => (
                    <li key={c.slug}>
                      <Link to={catalogUrl({ gender: active, type: c.slug })} onClick={onClose}>
                        {pick(c.name)} <span className={styles.count}>{c.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>{t("menu.seasons")}</h3>
                <ul>
                  {SEASONS.map((s) => (
                    <li key={s.slug}>
                      <Link to={catalogUrl({ gender: active, season: s.slug })} onClick={onClose}>
                        <SeasonIcon season={s.slug} className={styles.seasonIcon} /> {pick(s.name)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <Link to={catalogUrl({ gender: active })} className={styles.promo} onClick={onClose}>
            <img src={gender.image} alt="" />
            <span className={styles.promoText}>
              <b>{pick(gender.name)}</b>
              {t("home.genderCount", { n: ofGender.length })}
            </span>
          </Link>
        </div>
      </div>
    </>
  );
}
