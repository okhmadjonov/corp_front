import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "@/api/catalog";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { clothesCardProps, patternCardProps } from "@/features/catalog/cardProps";
import { FavoriteButton } from "@/features/favorites/FavoriteButton";
import { Section } from "@/features/home/Section";
import styles from "./SimilarProducts.module.scss";

interface Props {
  kind: "clothes" | "patterns";
  /** shu mahsulotning o'zi ko'rsatilmaydi */
  excludeId: number;
  genderId: number;
  seasonId: number;
}

const SHOW = 4;

/** O'xshash: shu jins va fasldagi ommabop mahsulotlar (bo'lmasa — bo'lim chiqmaydi) */
export function SimilarProducts({ kind, excludeId, genderId, seasonId }: Props) {
  const params = { gender_id: genderId, season_id: seasonId, sort: "popular" as const, limit: SHOW + 1, offset: 0 };

  const clothes = useQuery({
    queryKey: ["catalog", "clothes", "similar", genderId, seasonId],
    queryFn: () => catalogApi.listClothes(params),
    enabled: kind === "clothes",
    staleTime: 60_000,
  });
  const patterns = useQuery({
    queryKey: ["catalog", "patterns", "similar", genderId, seasonId],
    queryFn: () => catalogApi.listPatterns(params),
    enabled: kind === "patterns",
    staleTime: 60_000,
  });

  const clothesItems = (clothes.data?.items ?? []).filter((c) => c.id !== excludeId).slice(0, SHOW);
  const patternItems = (patterns.data?.items ?? []).filter((p) => p.id !== excludeId).slice(0, SHOW);

  if ((kind === "clothes" ? clothesItems : patternItems).length === 0) return null;

  return (
    <Section
      title={kind === "clothes" ? "O'xshash kiyimlar" : "O'xshash patternlar"}
      moreTo={`/${kind}?gender=${genderId}&season=${seasonId}`}
    >
      <div className={styles.grid}>
        {kind === "clothes"
          ? clothesItems.map((c) => (
              <ProductCard key={c.id} {...clothesCardProps(c)} action={<FavoriteButton kind="clothes" id={c.id} />} />
            ))
          : patternItems.map((p) => (
              <ProductCard key={p.id} {...patternCardProps(p)} action={<FavoriteButton kind="patterns" id={p.id} />} />
            ))}
      </div>
    </Section>
  );
}
