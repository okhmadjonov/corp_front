import { Link } from "react-router-dom";
import { HomePhoto } from "./HomePhoto";
import { pick, useHomeImages } from "./useHomeImages";
import styles from "./PromoBanner.module.scss";

/** Keng e'lon banneri: chapda matn, o'ngda 3 ta rasm kollaji (bazadan; yo'q bo'lsa shimmer) */
export function PromoBanner() {
  const images = useHomeImages();
  // plitkalardagidan boshqa rasmlar (1-o'rindagi); kam bo'lsa boshidan aylanadi
  const collage = [pick(images.women, 1), pick(images.men, 1), pick(images.kids, 1)];

  return (
    <section className={styles.banner}>
      <div className={styles.text}>
        <span className={styles.eyebrow}>Yangi mavsum</span>
        <h2 className={styles.title}>Kuz — qish kolleksiyasi</h2>
        <p className={styles.desc}>
          Issiq kurtkalar, ko'ylaklar va ularni o'zingiz tikishingiz uchun
          andozalar — hammasi bir joyda.
        </p>
        <div className={styles.buttons}>
          <Link to="/clothes" className={styles.primary}>
            Kiyimlarni ko'rish
          </Link>
          <Link to="/patterns" className={styles.secondary}>
            Andozalar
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
