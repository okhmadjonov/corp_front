import { Link } from "react-router-dom";
import { HomePhoto } from "./HomePhoto";
import { pick, useHomeImages } from "./useHomeImages";
import { CATEGORY_TITLES, type FeedCategory } from "./categories";
import styles from "./CategoryTiles.module.scss";

interface Props {
  active: FeedCategory | null;
  /** plitka bosilganda o'tiladigan manzil (lentani filtrlaydi) */
  hrefFor: (category: FeedCategory) => string;
}

export function CategoryTiles({ active, hrefFor }: Props) {
  const images = useHomeImages();

  // rasm — shu bo'limdagi eng yangi mahsulotniki; yo'q bo'lsa shimmer
  const tiles: { key: FeedCategory; image?: { src: string } }[] = [
    { key: "women", image: pick(images.women, 0) },
    { key: "men", image: pick(images.men, 0) },
    { key: "kids", image: pick(images.kids, 0) },
    { key: "patterns", image: pick(images.patterns, 0) },
  ];

  return (
    <section className={styles.grid} aria-label="Kategoriyalar">
      {tiles.map((t, i) => {
        const on = active === t.key;
        return (
          <Link
            key={t.key}
            to={hrefFor(t.key)}
            preventScrollReset
            className={on ? `${styles.tile} ${styles.active}` : styles.tile}
            aria-current={on ? "true" : undefined}
          >
            <HomePhoto
              src={t.image?.src}
              className={styles.img}
              imgClassName={styles.photo}
              priority={i < 2}
            />
            <span className={styles.label}>{CATEGORY_TITLES[t.key]}</span>
          </Link>
        );
      })}
    </section>
  );
}
