import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "@/api/catalog";
import { CategoryTiles } from "@/features/home/CategoryTiles";
import { Lookbook } from "@/features/home/Lookbook";
import { ProductRow } from "@/features/home/ProductRow";
import { PromoBanner } from "@/features/home/PromoBanner";
import { Section } from "@/features/home/Section";
import { RecentlyViewed } from "@/features/recent/RecentlyViewed";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./HomePage.module.scss";

export default function HomePage() {
  useDocumentTitle();

  // fasllar bazadan — faqat mavjudlari ko'rsatiladi
  const seasons = useQuery({
    queryKey: ["catalog", "seasons"],
    queryFn: catalogApi.seasons,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <div className={styles.page}>
      <h1 className="visually-hidden">sololearn.uz — tayyor kiyimlar va tikish uchun andozalar</h1>

      <CategoryTiles />

      {seasons.data && seasons.data.length > 0 && (
        <nav className={styles.seasons} aria-label="Fasl bo'yicha">
          <span className={styles.seasonsLabel}>Fasl bo'yicha:</span>
          {seasons.data.map((s) => (
            <Link key={s.id} to={`/clothes?season=${s.id}`} className={styles.season}>
              {s.name}
            </Link>
          ))}
        </nav>
      )}

      <Section title="Yangi kiyimlar" subtitle="Katalogga oxirgi qo'shilganlar" moreTo="/clothes">
        <ProductRow kind="clothes" sort="new" limit={8} badge="Yangi" />
      </Section>

      <PromoBanner />

      <Section title="Yangi patternlar" subtitle="O'zingiz tikishingiz uchun andozalar" moreTo="/patterns">
        <ProductRow kind="patterns" sort="new" limit={4} badge="Yangi" />
      </Section>

      <Section title="Kim uchun?" subtitle="Ayollar, erkaklar va bolalar kiyimlari">
        <Lookbook />
      </Section>

      <Section title="Ommabop" subtitle="Eng ko'p ko'rilgan kiyimlar" moreTo="/clothes?sort=popular">
        <ProductRow kind="clothes" sort="popular" limit={4} />
      </Section>

      <RecentlyViewed />
    </div>
  );
}
