import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiSliders, FiX } from "react-icons/fi";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button } from "@/components/Button/Button";
import { Drawer } from "@/components/Drawer/Drawer";
import { Doodle } from "@/components/Doodle/Doodle";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Pagination } from "@/components/Pagination/Pagination";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { ProductRail } from "@/components/ProductRail/ProductRail";
import { SeasonIcon } from "@/components/SeasonIcon/SeasonIcon";
import { useI18n } from "@/i18n/i18n";
import { AGE_CATEGORIES, CLOTHING_TYPES, GENDERS, HERO_IMAGES, SEASONS, type GenderSlug, type SeasonSlug } from "@/mock/data";
import { filterProducts, recommend, sortProducts, SORTS, type CatalogFilters, type SortKey } from "@/utils/catalog";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { Filters } from "./Filters";
import styles from "./Catalog.module.scss";

const PAGE_SIZE = 12;
type FilterKey = keyof CatalogFilters;

function readFilters(params: URLSearchParams): CatalogFilters {
  const get = (k: string) => params.get(k) || undefined;
  return {
    gender: get("gender") as GenderSlug | undefined,
    age: get("age"),
    season: get("season") as SeasonSlug | undefined,
    type: get("type"),
    price: get("price") as CatalogFilters["price"],
    q: get("q"),
  };
}

export default function CatalogPage() {
  const { t, pick } = useI18n();
  const [params, setParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filters = readFilters(params);
  const sort = (SORTS.includes(params.get("sort") as SortKey) ? params.get("sort") : "new") as SortKey;
  const page = Math.max(0, Number(params.get("page") ?? 1) - 1);

  const results = sortProducts(filterProducts(filters), sort);
  const visible = results.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const update = (patch: Partial<CatalogFilters> & { sort?: SortKey; page?: number }) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    if (next.get("sort") === "new") next.delete("sort");
    setParams(next);
  };

  const reset = () => setParams(params.get("sort") ? { sort: params.get("sort")! } : {});

  const gender = GENDERS.find((g) => g.slug === filters.gender);
  const seasonSel = SEASONS.find((s) => s.slug === filters.season);
  const title = filters.q
    ? t("catalog.searchFor", { q: filters.q })
    : gender
      ? pick(gender.name)
      : t("catalog.title");

  // Jins / fasl / tekin tanlanganda — rasmli sarlavha-banner
  const banner = filters.q
    ? null
    : gender
      ? { image: gender.image, title: seasonSel ? `${pick(gender.name)} · ${pick(seasonSel.name)}` : pick(gender.name), season: seasonSel?.slug }
      : seasonSel
        ? { image: seasonSel.image, title: pick(seasonSel.name), season: seasonSel.slug }
        : filters.price === "free"
          ? { image: HERO_IMAGES.flatlay, title: t("header.freePatterns"), season: undefined }
          : null;
  useDocumentTitle(title);

  // tanlangan filtrlar "chip" ko'rinishida
  const chips: { key: FilterKey; label: string }[] = [];
  if (gender) chips.push({ key: "gender", label: pick(gender.name) });
  const age = AGE_CATEGORIES.find((a) => a.slug === filters.age);
  if (age) chips.push({ key: "age", label: pick(age.name) });
  const season = SEASONS.find((s) => s.slug === filters.season);
  if (season) chips.push({ key: "season", label: pick(season.name) });
  const type = CLOTHING_TYPES.find((c) => c.slug === filters.type);
  if (type) chips.push({ key: "type", label: pick(type.name) });
  if (filters.price) chips.push({ key: "price", label: t(`catalog.price.${filters.price}`) });
  if (filters.q) chips.push({ key: "q", label: `«${filters.q}»` });

  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[{ label: t("common.home"), to: "/" }, ...(gender || filters.q ? [{ label: t("catalog.title"), to: "/catalog" }] : []), { label: title }]}
      />

      {banner && (
        <section className={styles.banner}>
          <div className={styles.bannerText}>
            <p className={styles.bannerEyebrow}>
              {banner.season && <SeasonIcon season={banner.season} />} {t("catalog.title")}
            </p>
            <h1>{banner.title}</h1>
            <p>{t("catalog.results", { n: results.length })}</p>
          </div>
          <img src={banner.image.replace(/w=\d+/, "w=900")} alt="" />
        </section>
      )}

      <header className={`${styles.head} ${banner ? styles.headSlim : ""}`}>
        {!banner && (
          <div>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.count}>{t("catalog.results", { n: results.length })}</p>
          </div>
        )}
        <div className={styles.headTools}>
          <Button
            variant="secondary"
            className={styles.filterBtn}
            icon={<FiSliders />}
            onClick={() => setDrawerOpen(true)}
          >
            {t("catalog.filters")}
            {chips.length > 0 && <span className={styles.badge}>{chips.length}</span>}
          </Button>
          <label className={styles.sort}>
            <span>{t("catalog.sort")}:</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
              {SORTS.map((s) => (
                <option key={s} value={s}>
                  {t(`catalog.sort.${s}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={styles.aside}>
          <Filters filters={filters} onChange={update} />
        </aside>

        <div className={styles.results}>
          {chips.length > 0 && (
            <div className={styles.chips}>
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className={styles.activeChip}
                  onClick={() => update(c.key === "gender" ? { gender: undefined, age: undefined } : ({ [c.key]: undefined } as CatalogFilters))}
                >
                  {c.label} <FiX aria-hidden="true" />
                </button>
              ))}
              <button type="button" className={styles.resetLink} onClick={reset}>
                {t("catalog.reset")}
              </button>
            </div>
          )}

          {visible.length === 0 ? (
            <EmptyState
              art={<Doodle kind="search" />}
              title={t("catalog.empty.title")}
              text={t("catalog.empty.text")}
              action={
                <Button variant="secondary" onClick={reset}>
                  {t("catalog.reset")}
                </Button>
              }
            />
          ) : (
            <div className={styles.grid}>
              {visible.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 4} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            total={results.length}
            pageSize={PAGE_SIZE}
            onChange={(p) => {
              update({ page: p + 1 });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </div>

      {visible.length === 0 && (
        <ProductRail title={t("common.popularPatterns")} eyebrow={t("common.picks")} products={recommend()} moreTo="/catalog?sort=popular" />
      )}

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={t("catalog.filters")}
        side="right"
        footer={
          <div className={styles.drawerFooter}>
            <Button variant="ghost" onClick={reset}>
              {t("catalog.reset")}
            </Button>
            <Button block onClick={() => setDrawerOpen(false)}>
              {t("catalog.apply", { n: results.length })}
            </Button>
          </div>
        }
      >
        <Filters filters={filters} onChange={update} />
      </Drawer>
    </div>
  );
}
