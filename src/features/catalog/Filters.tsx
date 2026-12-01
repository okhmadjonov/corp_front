import type { NamedItem, Tag } from "@/types/catalog";
import type { CatalogFilters } from "./useCatalogFilters";
import styles from "./Filters.module.scss";

interface Props {
  filters: CatalogFilters;
  update: (patch: Partial<CatalogFilters>) => void;
  genders?: NamedItem[];
  seasons?: NamedItem[];
  tags?: Tag[];
  /** radio nomlari takrorlanmasin (yon panel va telefon oynasi bir vaqtda) */
  idPrefix: string;
}

function RadioGroup({
  name,
  title,
  options,
  value,
  onChange,
}: {
  name: string;
  title: string;
  options: { key: number; label: string }[];
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.title}>{title}</legend>
      <label className={styles.option}>
        <input type="radio" name={name} checked={value === null} onChange={() => onChange(null)} />
        <span>Hammasi</span>
      </label>
      {options.map((o) => (
        <label key={o.key} className={styles.option}>
          <input type="radio" name={name} checked={value === o.key} onChange={() => onChange(o.key)} />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

/** Filtrlar ro'yxati — yon panelda (kompyuter) va oynada (telefon) bir xil */
export function Filters({ filters, update, genders = [], seasons = [], tags = [], idPrefix }: Props) {
  return (
    <div className={styles.filters}>
      {genders.length > 0 && (
        <RadioGroup
          name={`${idPrefix}-gender`}
          title="Kim uchun"
          options={genders.map((g) => ({ key: g.id, label: g.name }))}
          value={filters.gender}
          onChange={(gender) => update({ gender })}
        />
      )}
      {seasons.length > 0 && (
        <RadioGroup
          name={`${idPrefix}-season`}
          title="Fasl"
          options={seasons.map((s) => ({ key: s.id, label: s.name }))}
          value={filters.season}
          onChange={(season) => update({ season })}
        />
      )}
      {tags.length > 0 && (
        <fieldset className={styles.group}>
          <legend className={styles.title}>Teglar</legend>
          <div className={styles.chips}>
            {tags.map((t) => {
              const on = filters.tag === t.slug;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  className={on ? `${styles.chip} ${styles.chipOn}` : styles.chip}
                  onClick={() => update({ tag: on ? null : t.slug })}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
