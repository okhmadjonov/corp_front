import { useRef } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { useI18n } from "@/i18n/i18n";
import type { Product } from "@/mock/data";
import styles from "./ProductRail.module.scss";

interface Props {
  title: string;
  /** sarlavha ustidagi kichik yozuv */
  eyebrow?: string;
  products: Product[];
  moreTo?: string;
}

/** Gorizontal aylanadigan mahsulotlar qatori (bosh sahifa, o'xshashlar) */
export function ProductRail({ title, eyebrow, products, moreTo }: Props) {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (products.length === 0) return null;

  return (
    <section className={styles.rail} data-reveal>
      <header className={styles.head}>
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className={styles.title}>{title}</h2>
        </div>
        <div className={styles.tools}>
          {moreTo && (
            <Link to={moreTo} className={styles.more}>
              {t("common.viewAll")} <FiChevronRight aria-hidden="true" />
            </Link>
          )}
          <button type="button" className={styles.arrow} onClick={() => scroll(-1)} aria-label="←">
            <FiChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={styles.arrow} onClick={() => scroll(1)} aria-label="→">
            <FiChevronRight aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className={styles.track} ref={trackRef}>
        {products.map((p) => (
          <div key={p.id} className={styles.item}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
