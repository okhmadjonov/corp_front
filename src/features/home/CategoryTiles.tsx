import { Link } from "react-router-dom";
import { HomePhoto } from "./HomePhoto";
import { pick, useHomeImages } from "./useHomeImages";
import { useGenderLink } from "./useGenderLink";
import styles from "./CategoryTiles.module.scss";

export function CategoryTiles() {
  const genderLink = useGenderLink();
  const images = useHomeImages();

  // rasm — shu bo'limdagi eng yangi mahsulotniki; yo'q bo'lsa shimmer
  const tiles = [
    { title: "Ayollar uchun", to: genderLink("women"), image: pick(images.women, 0) },
    { title: "Erkaklar uchun", to: genderLink("men"), image: pick(images.men, 0) },
    { title: "Bolalar uchun", to: genderLink("kids"), image: pick(images.kids, 0) },
    { title: "Andozalar", to: "/patterns", image: pick(images.patterns, 0) },
  ];

  return (
    <section className={styles.grid} aria-label="Kategoriyalar">
      {tiles.map((t, i) => (
        <Link key={t.title} to={t.to} className={styles.tile}>
          <HomePhoto
            src={t.image?.src}
            className={styles.img}
            imgClassName={styles.photo}
            priority={i < 2}
          />
          <span className={styles.label}>{t.title}</span>
        </Link>
      ))}
    </section>
  );
}
