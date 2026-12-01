import { useQuery } from "@tanstack/react-query";
import { FiAlertCircle } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { Button } from "@/components/Button/Button";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { ProductGridSkeleton } from "@/components/ProductGridSkeleton/ProductGridSkeleton";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { clothesCardProps, patternCardProps } from "@/features/catalog/cardProps";
import { FavoriteButton } from "@/features/favorites/FavoriteButton";
import type { Sort } from "@/types/catalog";
import { getErrorMessage } from "@/utils/errors";
import styles from "./ProductRow.module.scss";

interface Props {
  kind: "clothes" | "patterns";
  sort: Sort;
  limit: number;
  badge?: string;
}

/** Bosh sahifadagi mahsulotlar to'ri (yangi / ommabop) */
export function ProductRow({ kind, sort, limit, badge }: Props) {
  const params = { sort, limit, offset: 0 };

  const clothes = useQuery({
    queryKey: ["catalog", "clothes", "home", sort, limit],
    queryFn: () => catalogApi.listClothes(params),
    enabled: kind === "clothes",
  });
  const patterns = useQuery({
    queryKey: ["catalog", "patterns", "home", sort, limit],
    queryFn: () => catalogApi.listPatterns(params),
    enabled: kind === "patterns",
  });

  const q = kind === "clothes" ? clothes : patterns;

  if (q.isLoading) return <ProductGridSkeleton className={styles.grid} count={limit} />;

  if (q.error) {
    return (
      <StateMessage
        compact
        icon={FiAlertCircle}
        title="Yuklab bo'lmadi"
        text={getErrorMessage(q.error)}
        action={
          <Button variant="secondary" onClick={() => q.refetch()}>
            Qayta urinish
          </Button>
        }
      />
    );
  }

  const empty = kind === "clothes" ? !clothes.data?.items.length : !patterns.data?.items.length;
  if (empty) {
    return <StateMessage compact title="Hozircha bu yerda hech narsa yo'q" />;
  }

  return (
    <div className={styles.grid}>
      {kind === "clothes"
        ? clothes.data!.items.map((c) => (
            <ProductCard key={c.id} {...clothesCardProps(c)} badge={badge} action={<FavoriteButton kind="clothes" id={c.id} />} />
          ))
        : patterns.data!.items.map((p) => (
            <ProductCard key={p.id} {...patternCardProps(p)} badge={badge} action={<FavoriteButton kind="patterns" id={p.id} />} />
          ))}
    </div>
  );
}
