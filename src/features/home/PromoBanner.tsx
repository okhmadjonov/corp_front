import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { FiArrowRight } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { formatNumber } from "@/utils/format";
import { HomePhoto } from "./HomePhoto";
import { pick, useHomeImages } from "./useHomeImages";
import styles from "./PromoBanner.module.scss";

const COUNT = { sort: "new" as const, limit: 1, offset: 0 };

/**
 * Keng banner: sayt nima ekanligi + bazadagi haqiqiy sonlar + 3 ta rasm (bazadan; yo'q bo'lsa shimmer).
 * Hech qanday o'ylab topilgan aksiya yoki "kolleksiya" yo'q.
 */
export function PromoBanner() {
  const images = useHomeImages();
  const collage = [pick(images.women, 1), pick(images.men, 1), pick(images.kids, 1)];

  const clothes = useQuery({
    queryKey: ["catalog", "clothes", "count"],
    queryFn: () => catalogApi.listClothes(COUNT),
    staleTime: 5 * 60 * 1000,
  });
  const patterns = useQuery({
    queryKey: ["catalog", "patterns", "count"],
    queryFn: () => catalogApi.listPatterns(COUNT),
    staleTime: 5 * 60 * 1000,
  });

  const stats = [
    { value: clothes.data?.total, label: "tayyor kiyim", to: "/clothes" },
    { value: patterns.data?.total, label: "pattern (andoza)", to: "/patterns" },
  ].filter((s) => s.value);

  return (
    <section className={styles.banner}>
      <div className={styles.text}>
        <span className={styles.eyebrow}>sololearn.uz katalogi</span>
        <h2 className={styles.title}>Tayyor kiyim tanlang yoki o'zingiz tiking</h2>
        <p className={styles.desc}>
          Ayollar, erkaklar va bolalar uchun kiyimlar hamda ularni tikish uchun andozalar — barchasi bir joyda.
        </p>

        {stats.length > 0 && (
          <div className={styles.stats}>
            {stats.map((s) => (
              <Link key={s.to} to={s.to} className={styles.stat}>
                <b className="num">{formatNumber(s.value!)}</b>
                <span>{s.label}</span>
              </Link>
            ))}
          </div>
        )}

        <div className={styles.buttons}>
          <Link to="/clothes" className={styles.primary}>
            Kiyimlarni ko'rish <FiArrowRight aria-hidden="true" />
          </Link>
          <Link to="/patterns" className={styles.secondary}>
            Patternlar
          </Link>
        </div>
      </div>

      <div className={styles.collage} aria-hidden="true">
        {collage.map((image, i) => (
          <span key={i} className={styles.frame}>
            <HomePhoto src={image?.src} className={styles.img} imgClassName={styles.photo} />
          </span>
        ))}
      </div>
    </section>
  );
}
