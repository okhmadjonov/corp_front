import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { mediaUrl } from "@/utils/media";
import styles from "./ProductCard.module.scss";

interface Props {
  to: string;
  image?: string | null;
  title: string;
  brand?: string | null;
  meta?: string;
  price?: string;
  /** narx yo'q bo'lsa kulrang matn */
  priceMuted?: boolean;
  action?: ReactNode;
  /** rasm ustidagi belgi, masalan "Yangi" */
  badge?: string;
  priority?: boolean;
}

export function ProductCard({ to, image, title, brand, meta, price, priceMuted, action, badge, priority }: Props) {
  return (
    <article className={styles.card}>
      <Link to={to} className={styles.link}>
        <div className={styles.media}>
          <SmartImage src={image ? mediaUrl(image) : null} alt={title} contain priority={priority} />
          {badge && <span className={styles.badge}>{badge}</span>}
        </div>
        <div className={styles.body}>
          {brand && <span className={styles.brand}>{brand}</span>}
          <h3 className={styles.title}>{title}</h3>
          {meta && <span className={styles.meta}>{meta}</span>}
          {price && <span className={`${styles.price} ${priceMuted ? styles.muted : ""}`}>{price}</span>}
        </div>
      </Link>
      {action && <div className={styles.action}>{action}</div>}
    </article>
  );
}
