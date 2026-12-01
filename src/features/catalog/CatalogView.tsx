import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FiAlertCircle, FiSearch, FiSliders, FiX } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button } from "@/components/Button/Button";
import { Drawer } from "@/components/Drawer/Drawer";
import { Pagination } from "@/components/Pagination/Pagination";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton/ProductGridSkeleton";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { FavoriteButton } from "@/features/favorites/FavoriteButton";
import type { Sort } from "@/types/catalog";
import { getErrorMessage } from "@/utils/errors";
import { useDebouncedValue } from "@/utils/useDebouncedValue";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { clothesCardProps, patternCardProps } from "./cardProps";
import { Filters } from "./Filters";
import { useCatalogFilters } from "./useCatalogFilters";
import styles from "./CatalogView.module.scss";

const PAGE_SIZE = 12;
const FIVE_MIN = 5 * 60 * 1000;

const TEXT = {
  clothes: { title: "Kiyimlar", noun: "kiyim", intro: "Tayyor kiyimlar: o'lcham va ranglari bilan." },
  patterns: { title: "Patternlar", noun: "pattern", intro: "Kiyim andozalari — o'zingiz tikishingiz uchun." },
};

/** Kiyimlar va patternlar ro'yxati (filtr, qidiruv, saralash, sahifalash) */
export function CatalogView({ kind }: { kind: "clothes" | "patterns" }) {
  const { filters, update, reset, activeCount } = useCatalogFilters();
  const [drawer, setDrawer] = useState(false);
  const text = TEXT[kind];

  const genders = useQuery({ queryKey: ["catalog", "genders"], queryFn: catalogApi.genders, staleTime: FIVE_MIN });
  const seasons = useQuery({ queryKey: ["catalog", "seasons"], queryFn: catalogApi.seasons, staleTime: FIVE_MIN });
  const tags = useQuery({ queryKey: ["catalog", "tags"], queryFn: catalogApi.tags, staleTime: FIVE_MIN });

  const params = {
    gender_id: filters.gender ?? undefined,
    season_id: filters.season ?? undefined,
    tag: filters.tag ?? undefined,
    q: filters.q || undefined,
    sort: filters.sort,
    limit: PAGE_SIZE,
    offset: filters.page * PAGE_SIZE,
  };

  const clothes = useQuery({
    queryKey: ["catalog", "clothes", filters],
    queryFn: () => catalogApi.listClothes(params),
    placeholderData: keepPreviousData,
    enabled: kind === "clothes",
  });
  const patterns = useQuery({
    queryKey: ["catalog", "patterns", filters],
    queryFn: () => catalogApi.listPatterns(params),
    placeholderData: keepPreviousData,
    enabled: kind === "patterns",
  });
  const query = kind === "clothes" ? clothes : patterns;
  const data = query.data;

  const genderName = genders.data?.find((g) => g.id === filters.gender)?.name;
  const seasonName = seasons.data?.find((s) => s.id === filters.season)?.name;
  const tagName = tags.data?.find((t) => t.slug === filters.tag)?.name;
  const heading = genderName ? `${text.title}: ${genderName}` : text.title;
  useDocumentTitle(heading);

  // kategoriya ichida qidiruv: yozib bo'lgach URL'ga tushadi
  const [search, setSearch] = useState(filters.q);
  const [lastQ, setLastQ] = useState(filters.q);
  if (lastQ !== filters.q) {
    setLastQ(filters.q);
    setSearch(filters.q);
  }
  const debounced = useDebouncedValue(search, 450);
  useEffect(() => {
    // faqat yozish to'xtaganda (debounced === search); chip bilan tozalanganda eski qiymat qaytmasin
    if (debounced === search && debounced.trim() !== filters.q) update({ q: debounced });
  }, [debounced, search, filters.q, update]);

  const chips = [
    genderName && { key: "gender", label: genderName, clear: () => update({ gender: null }) },
    seasonName && { key: "season", label: seasonName, clear: () => update({ season: null }) },
    tagName && { key: "tag", label: `#${tagName}`, clear: () => update({ tag: null }) },
    filters.q && { key: "q", label: `«${filters.q}»`, clear: () => update({ q: "" }) },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[];

  const filterProps = {
    filters,
    update,
    genders: genders.data,
    seasons: seasons.data,
    tags: tags.data,
  };

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: "Bosh sahifa", to: "/" }, { label: text.title }]} />

      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>{heading}</h1>
          <p className={styles.intro}>
            {data ? (
              <>
                <b className="num">{data.total}</b> ta {text.noun}
                {activeCount > 0 ? " topildi" : ""}
              </>
            ) : (
              text.intro
            )}
          </p>
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={styles.aside} aria-label="Filtrlar">
          <div className={styles.asideHead}>
            <h2>Filtrlar</h2>
            {activeCount > 0 && (
              <button type="button" className={styles.reset} onClick={reset}>
                Tozalash
              </button>
            )}
          </div>
          <Filters {...filterProps} idPrefix="side" />
        </aside>

        <section className={styles.content} aria-label={`${text.title} ro'yxati`}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <FiSearch aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`${text.title} ichida qidirish…`}
                aria-label={`${text.title} ichida qidirish`}
              />
            </div>

            <button type="button" className={styles.filterBtn} onClick={() => setDrawer(true)}>
              <FiSliders aria-hidden="true" />
              Filtrlar
              {activeCount > 0 && <span className={styles.badge}>{activeCount}</span>}
            </button>

            <label className={styles.sort}>
              <span>Saralash:</span>
              <select value={filters.sort} onChange={(e) => update({ sort: e.target.value as Sort })}>
                <option value="new">Avval yangilari</option>
                <option value="popular">Ommabopligi bo'yicha</option>
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className={styles.chips}>
              {chips.map((c) => (
                <button key={c.key} type="button" className={styles.chip} onClick={c.clear} aria-label={`${c.label} filtrini olib tashlash`}>
                  {c.label}
                  <FiX aria-hidden="true" />
                </button>
              ))}
              {chips.length > 1 && (
                <button type="button" className={styles.clearAll} onClick={reset}>
                  Hammasini tozalash
                </button>
              )}
            </div>
          )}

          {query.isLoading ? (
            <ProductGridSkeleton className={styles.grid} count={PAGE_SIZE} />
          ) : query.error && !data ? (
            <StateMessage
              icon={FiAlertCircle}
              title="Yuklab bo'lmadi"
              text={getErrorMessage(query.error)}
              action={
                <Button variant="secondary" onClick={() => query.refetch()}>
                  Qayta urinish
                </Button>
              }
            />
          ) : !data || data.items.length === 0 ? (
            <StateMessage
              icon={FiSearch}
              title="Hech narsa topilmadi"
              text={activeCount > 0 ? "Filtrlarni o'zgartirib yoki qidiruvni tozalab ko'ring." : `Hozircha ${text.noun} qo'shilmagan.`}
              action={
                activeCount > 0 && (
                  <Button variant="secondary" onClick={reset}>
                    Filtrlarni tozalash
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div className={`${styles.grid} ${query.isPlaceholderData ? styles.fetching : ""}`} aria-busy={query.isFetching}>
                {kind === "clothes"
                  ? clothes.data!.items.map((c, i) => (
                      <ProductCard
                        key={c.id}
                        {...clothesCardProps(c)}
                        priority={i < 4}
                        action={<FavoriteButton kind="clothes" id={c.id} />}
                      />
                    ))
                  : patterns.data!.items.map((p, i) => (
                      <ProductCard
                        key={p.id}
                        {...patternCardProps(p)}
                        priority={i < 4}
                        action={<FavoriteButton kind="patterns" id={p.id} />}
                      />
                    ))}
              </div>

              <Pagination
                page={filters.page}
                total={data.total}
                pageSize={PAGE_SIZE}
                onChange={(page) => {
                  update({ page });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </>
          )}
        </section>
      </div>

      <Drawer
        open={drawer}
        onClose={() => setDrawer(false)}
        title="Filtrlar"
        side="bottom"
        footer={
          <>
            <Button variant="secondary" onClick={reset} disabled={activeCount === 0}>
              Tozalash
            </Button>
            <Button onClick={() => setDrawer(false)}>
              {data ? `${data.total} ta natijani ko'rish` : "Ko'rish"}
            </Button>
          </>
        }
      >
        <Filters {...filterProps} idPrefix="sheet" />
      </Drawer>
    </div>
  );
}
