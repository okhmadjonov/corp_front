import { useQueries, useQuery } from "@tanstack/react-query";
import { catalogApi } from "@/api/catalog";
import { mediaUrl } from "@/utils/media";
import { GENDER_NAMES, type GenderKey } from "./useGenderLink";

/** Bosh sahifa bezagi uchun bazadagi rasm: qaysi mahsulotniki va qayerga olib boradi */
export interface HomeImage {
  src: string;
  to: string;
  alt: string;
}

const KEYS: GenderKey[] = ["women", "men", "kids"];
const LIMIT = 12; // har jinsdan eng yangi 12 ta kiyim
const STALE = 5 * 60 * 1000;

/**
 * Admin yuklagan rasmlar: har jins bo'yicha eng yangi kiyimlar va eng yangi andozalar.
 * Rasmi yo'q mahsulotlar tashlab ketiladi. Yuklanayotganda yoki rasm bo'lmasa ro'yxat bo'sh —
 * komponentlar o'sha joyda shimmer ko'rsatadi.
 */
export function useHomeImages() {
  const genders = useQuery({
    queryKey: ["catalog", "genders"],
    queryFn: catalogApi.genders,
    staleTime: STALE,
  });

  const clothes = useQueries({
    queries: KEYS.map((key) => {
      const gender = genders.data?.find((g) => g.name === GENDER_NAMES[key]);
      return {
        queryKey: ["catalog", "clothes", "home-images", key, gender?.id],
        queryFn: () =>
          catalogApi.listClothes({ gender_id: gender!.id, sort: "new", limit: LIMIT, offset: 0 }),
        enabled: Boolean(gender),
        staleTime: STALE,
      };
    }),
  });

  const patterns = useQuery({
    queryKey: ["catalog", "patterns", "home-images"],
    queryFn: () => catalogApi.listPatterns({ sort: "new", limit: LIMIT, offset: 0 }),
    staleTime: STALE,
  });

  const byGender = Object.fromEntries(
    KEYS.map((key, i) => [
      key,
      (clothes[i].data?.items ?? []).flatMap((c): HomeImage[] => {
        const src = mediaUrl(c.main_thumb ?? c.main_image);
        return src ? [{ src, to: `/clothes/${c.slug}`, alt: c.name }] : [];
      }),
    ]),
  ) as Record<GenderKey, HomeImage[]>;

  const patternImages = (patterns.data?.items ?? []).flatMap((p): HomeImage[] => {
    const src = mediaUrl(p.preview_thumb ?? p.preview_image);
    return src ? [{ src, to: `/patterns/${p.slug}`, alt: p.name }] : [];
  });

  return { ...byGender, patterns: patternImages };
}

/** Ro'yxatdan i-rasm; rasm kam bo'lsa boshidan aylanadi, bo'sh bo'lsa undefined */
export const pick = <T,>(list: T[], i: number): T | undefined =>
  list.length ? list[i % list.length] : undefined;
