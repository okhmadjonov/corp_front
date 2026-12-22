import { Link } from "react-router-dom";
import { FiCheck, FiDownload, FiHeart, FiShoppingBag } from "react-icons/fi";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { useI18n } from "@/i18n/i18n";
import { ageOf, isNew, typeOf, type Product } from "@/mock/data";
import { useShop } from "@/store/shop";
import { useProductActions } from "@/store/useProductActions";
import styles from "./ProductCard.module.scss";

export function ProductCard({ product: p, priority }: { product: Product; priority?: boolean }) {
  const { t, pick, price } = useI18n();
  const shop = useShop();
  const actions = useProductActions();
  const favorite = shop.isFavorite(p.id);
  const owned = shop.isOwned(p.id);
  const inCart = shop.inCart(p.id);
  const free = p.price === 0;
  const href = `/p/${p.slug}`;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Link to={href} tabIndex={-1} aria-hidden="true">
          <SmartImage src={p.images[0]} alt="" ratio="3 / 4" priority={priority} />
        </Link>
        <div className={styles.badges}>
          {free && <span className={`${styles.badge} ${styles.free}`}>{t("common.free")}</span>}
          {isNew(p) && <span className={styles.badge}>{t("common.new")}</span>}
        </div>
        <button
          type="button"
          className={`${styles.fav} ${favorite ? styles.favOn : ""}`}
          onClick={() => actions.toggleFavorite(p)}
          aria-pressed={favorite}
          aria-label={favorite ? t("card.removeFavorite") : t("card.addFavorite")}
        >
          <FiHeart aria-hidden="true" />
        </button>
      </div>

      <div className={styles.body}>
        <p className={`${styles.price} ${free ? styles.priceFree : ""}`}>{price(p.price)}</p>
        <Link to={href} className={styles.name}>
          {pick(p.name)}
        </Link>
        <p className={styles.meta}>
          {pick(ageOf(p.age).name)} · {pick(typeOf(p.type).name)}
        </p>

        <div className={styles.actions}>
          {owned ? (
            <button type="button" className={`${styles.cta} ${styles.ctaOwned}`} onClick={() => actions.download(p)}>
              <FiDownload aria-hidden="true" /> {t("product.download")}
            </button>
          ) : free ? (
            <button type="button" className={`${styles.cta} ${styles.ctaSoft}`} onClick={() => actions.getFree(p)}>
              <FiDownload aria-hidden="true" /> {t("product.getFree")}
            </button>
          ) : inCart ? (
            <Link to="/cart" className={`${styles.cta} ${styles.ctaSoft}`}>
              <FiCheck aria-hidden="true" /> {t("card.inCart")}
            </Link>
          ) : (
            <button type="button" className={styles.cta} onClick={() => actions.addToCart(p)}>
              <FiShoppingBag aria-hidden="true" /> {t("card.addToCart")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
