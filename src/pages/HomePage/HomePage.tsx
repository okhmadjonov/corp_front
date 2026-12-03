import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FiX } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { CATEGORY_TITLES, type FeedCategory } from "@/features/home/categories";
import { CategoryTiles } from "@/features/home/CategoryTiles";
import { ImageFeed } from "@/features/home/ImageFeed";
import { GENDER_NAMES } from "@/features/home/useGenderLink";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./HomePage.module.scss";

const STALE = 5 * 60 * 1000;
const CATEGORIES = Object.keys(CATEGORY_TITLES) as FeedCategory[];

/**
 * Bosh sahifa: tepada kategoriyalar va fasllar, pastda bitta cheksiz rasm lentasi.
 * Kategoriya yoki fasl tanlansa (?cat=women&season=2) lenta shu yerning o'zida filtrlanadi.
 */
export default function HomePage() {
  useDocumentTitle();
  const [params] = useSearchParams();

  const catParam = params.get("cat") as FeedCategory | null;
  const cat = catParam && CATEGORIES.includes(catParam) ? catParam : null;
  const seasonId = Number(params.get("season")) || undefined;

  const genders = useQuery({ queryKey: ["catalog", "genders"], queryFn: catalogApi.genders, staleTime: STALE });
  // fasllar bazadan — faqat mavjudlari ko'rsatiladi
  const seasons = useQuery({ queryKey: ["catalog", "seasons"], queryFn: catalogApi.seasons, staleTime: STALE });

  const isGender = cat !== null && cat !== "patterns";
  const genderId = isGender ? genders.data?.find((g) => g.name === GENDER_NAMES[cat])?.id : undefined;
  // jins tanlangan bo'lsa, uning id'si kelguncha lenta kutadi (aks holda avval hammasi chiqib ketadi)
  const ready = !isGender || Boolean(genders.data);

  /** Joriy filtrlardan yangi manzil; tanlangan narsani qayta bossa — bekor bo'ladi */
  const href = (next: { cat?: FeedCategory | null; season?: number | null }) => {
    const sp = new URLSearchParams();
    const c = next.cat === undefined ? cat : next.cat;
    const s = next.season === undefined ? seasonId : next.season;
    if (c) sp.set("cat", c);
    if (s) sp.set("season", String(s));
    const qs = sp.toString();
    return qs ? `/?${qs}` : "/";
  };

  const seasonName = seasons.data?.find((s) => s.id === seasonId)?.name;
  const filtered = Boolean(cat || seasonId);

  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">sololearn.uz — tayyor kiyimlar va tikish uchun andozalar</h1>

      <CategoryTiles active={cat} hrefFor={(c) => href({ cat: c === cat ? null : c })} />

      {seasons.data && seasons.data.length > 0 && (
        <nav className={styles.seasons} aria-label="Fasl bo'yicha">
          <span className={styles.seasonsLabel}>Fasl bo'yicha:</span>
          {seasons.data.map((s) => {
            const on = s.id === seasonId;
            return (
              <Link
                key={s.id}
                to={href({ season: on ? null : s.id })}
                preventScrollReset
                className={on ? `${styles.season} ${styles.seasonOn}` : styles.season}
                aria-current={on ? "true" : undefined}
              >
                {s.name}
              </Link>
            );
          })}
        </nav>
      )}

      <div className={styles.feed}>
        {filtered && (
          <div className={styles.filterBar}>
            <span>{[cat && CATEGORY_TITLES[cat], seasonName].filter(Boolean).join(" · ")}</span>
            <Link to="/" preventScrollReset className={styles.clear}>
              <FiX aria-hidden="true" /> Tozalash
            </Link>
          </div>
        )}

        {ready && (
          <ImageFeed
            kind={cat === "patterns" ? "patterns" : "clothes"}
            genderId={genderId}
            seasonId={seasonId}
          />
        )}
      </div>
    </div>
  );
}
