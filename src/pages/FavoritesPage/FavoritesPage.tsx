import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FiAlertCircle, FiHeart } from "react-icons/fi";
import { favoritesApi, type FavoriteKind } from "@/api/favorites";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button } from "@/components/Button/Button";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton/ProductGridSkeleton";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { clothesCardProps, patternCardProps } from "@/features/catalog/cardProps";
import { FavoriteButton } from "@/features/favorites/FavoriteButton";
import { useFavorites } from "@/features/favorites/useFavorites";
import { getErrorMessage } from "@/utils/errors";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./FavoritesPage.module.scss";

export default function FavoritesPage() {
  const [params, setParams] = useSearchParams();
  const tab: FavoriteKind = params.get("tab") === "patterns" ? "patterns" : "clothes";
  const { ids } = useFavorites();
  useDocumentTitle("Sevimlilar");

  const clothes = useQuery({
    queryKey: ["favorites", "clothes"],
    queryFn: favoritesApi.clothes,
    enabled: tab === "clothes",
  });
  const patterns = useQuery({
    queryKey: ["favorites", "patterns"],
    queryFn: favoritesApi.patterns,
    enabled: tab === "patterns",
  });

  const current = tab === "clothes" ? clothes : patterns;
  const counts = { clothes: ids?.clothes_ids.length, patterns: ids?.pattern_ids.length };

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: "Bosh sahifa", to: "/" }, { label: "Sevimlilar" }]} />
      <h1 className={styles.title}>Sevimlilar</h1>

      <div className={styles.tabs} role="tablist">
        {(["clothes", "patterns"] as const).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            className={tab === k ? `${styles.tab} ${styles.active}` : styles.tab}
            onClick={() => setParams(k === "clothes" ? {} : { tab: k }, { replace: true })}
          >
            {k === "clothes" ? "Kiyimlar" : "Patternlar"}
            {counts[k] !== undefined && <span className={styles.count}>{counts[k]}</span>}
          </button>
        ))}
      </div>

      {current.isLoading ? (
        <ProductGridSkeleton className={styles.grid} count={4} />
      ) : current.error ? (
        <StateMessage
          icon={FiAlertCircle}
          title="Yuklab bo'lmadi"
          text={getErrorMessage(current.error)}
          action={
            <Button variant="secondary" onClick={() => current.refetch()}>
              Qayta urinish
            </Button>
          }
        />
      ) : current.data?.length === 0 ? (
        <StateMessage
          icon={FiHeart}
          title={tab === "clothes" ? "Sevimli kiyimlar yo'q" : "Sevimli patternlar yo'q"}
          text="Yoqqan mahsulotdagi yurakcha belgisini bosing — u shu yerda saqlanadi."
          action={
            <Link to={tab === "clothes" ? "/clothes" : "/patterns"} className={styles.cta}>
              {tab === "clothes" ? "Kiyimlarni ko'rish" : "Patternlarni ko'rish"}
            </Link>
          }
        />
      ) : (
        <div className={styles.grid}>
          {tab === "clothes"
            ? clothes.data?.map((c) => (
                <ProductCard key={c.id} {...clothesCardProps(c)} action={<FavoriteButton kind="clothes" id={c.id} />} />
              ))
            : patterns.data?.map((p) => (
                <ProductCard key={p.id} {...patternCardProps(p)} action={<FavoriteButton kind="patterns" id={p.id} />} />
              ))}
        </div>
      )}
    </div>
  );
}
