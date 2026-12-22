import { SeasonIcon } from "@/components/SeasonIcon/SeasonIcon";
import { useI18n } from "@/i18n/i18n";
import { AGE_CATEGORIES, CLOTHING_TYPES, GENDERS, SEASONS } from "@/mock/data";
import { filterProducts, type CatalogFilters } from "@/utils/catalog";
import styles from "./Catalog.module.scss";

interface Props {
  filters: CatalogFilters;
  onChange: (patch: Partial<CatalogFilters>) => void;
}

/** Katalog filtrlari (kompyuterda yon panel, telefonda Drawer ichida) */
export function Filters({ filters, onChange }: Props) {
  const { t, pick } = useI18n();
  const ages = AGE_CATEGORIES.filter((a) => a.gender === filters.gender);
  const typeBase = filterProducts({ ...filters, type: undefined });

  return (
    <div className={styles.filters}>
      <fieldset className={styles.group}>
        <legend>{t("catalog.gender")}</legend>
        <div className={styles.segment}>
          <button
            type="button"
            className={!filters.gender ? styles.segOn : undefined}
            onClick={() => onChange({ gender: undefined, age: undefined })}
          >
            {t("catalog.allGenders")}
          </button>
          {GENDERS.map((g) => (
            <button
              key={g.slug}
              type="button"
              className={filters.gender === g.slug ? styles.segOn : undefined}
              onClick={() => onChange({ gender: g.slug, age: undefined })}
            >
              {pick(g.name)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>{t("catalog.age")}</legend>
        {filters.gender ? (
          <div className={styles.options}>
            {ages.map((a) => (
              <label key={a.slug} className={styles.option}>
                <input
                  type="radio"
                  name="age"
                  checked={filters.age === a.slug}
                  onChange={() => onChange({ age: a.slug })}
                  onClick={() => filters.age === a.slug && onChange({ age: undefined })}
                />
                {pick(a.name)}
              </label>
            ))}
          </div>
        ) : (
          <p className={styles.hint}>{t("catalog.chooseGender")}</p>
        )}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>{t("catalog.season")}</legend>
        <div className={styles.seasonGrid}>
          {SEASONS.map((s) => (
            <button
              key={s.slug}
              type="button"
              className={filters.season === s.slug ? styles.chipOn : styles.chip}
              onClick={() => onChange({ season: filters.season === s.slug ? undefined : s.slug })}
              aria-pressed={filters.season === s.slug}
            >
              <SeasonIcon season={s.slug} /> {pick(s.name)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>{t("catalog.type")}</legend>
        <div className={styles.options}>
          {CLOTHING_TYPES.map((c) => {
            const count = typeBase.filter((p) => p.type === c.slug).length;
            return (
              <label key={c.slug} className={`${styles.option} ${count === 0 ? styles.optionOff : ""}`}>
                <input
                  type="checkbox"
                  checked={filters.type === c.slug}
                  disabled={count === 0 && filters.type !== c.slug}
                  onChange={() => onChange({ type: filters.type === c.slug ? undefined : c.slug })}
                />
                <span className={styles.optionName}>{pick(c.name)}</span>
                <span className={styles.optionCount}>{count}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>{t("catalog.price")}</legend>
        <div className={styles.segment}>
          {([undefined, "free", "paid"] as const).map((v) => (
            <button
              key={v ?? "all"}
              type="button"
              className={filters.price === v ? styles.segOn : undefined}
              onClick={() => onChange({ price: v })}
            >
              {t(v ? `catalog.price.${v}` : "catalog.price.all")}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
