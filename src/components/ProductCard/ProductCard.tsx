import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck, FiDownload, FiEye, FiHeart, FiShoppingBag } from "react-icons/fi";
import { PiRulerBold } from "react-icons/pi";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { QuickView } from "@/components/QuickView/QuickView";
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
  // sensor ekranlarda hover yo'q — chizmani tugma bilan ochamiz
  const [sketch, setSketch] = useState(false);
  const [quick, setQuick] = useState(false);
  const favorite = shop.isFavorite(p.id);
  const owned = shop.isOwned(p.id);
  const inCart = shop.inCart(p.id);
  const free = p.price === 0;
  const href = `/p/${p.slug}`;
  const type = typeOf(p.type);

  return (
    <article className={styles.card}>
      <div className={`${styles.media} ${sketch ? styles.mediaSketch : ""}`}>
        <Link to={href} tabIndex={-1} aria-hidden="true" className={styles.mediaLink}>
          <SmartImage src={p.images[0]} alt="" ratio="3 / 4" priority={priority} />
          <span className={styles.sketch}>
            <PatternSketch type={p.type} caption={p.sizeRange} />
          </span>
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
        <button
          type="button"
          className={styles.sketchToggle}
          onClick={() => setSketch((v) => !v)}
          aria-pressed={sketch}
          aria-label={sketch ? t("card.showPhoto") : t("card.showSketch")}
          title={sketch ? t("card.showPhoto") : t("card.showSketch")}
        >
          <PiRulerBold aria-hidden="true" />
          <span>{t("card.sketch")}</span>
        </button>
        <button type="button" className={styles.quick} onClick={() => setQuick(true)}>
          <FiEye aria-hidden="true" />
          <span>{t("quick.open")}</span>
        </button>
      </div>

      <div className={styles.body}>
        <p className={styles.meta}>
          {type ? pick(type.name) : ""} · {pick(ageOf(p.age).name)}
        </p>
        <Link to={href} className={styles.name}>
          {pick(p.name)}
        </Link>

        <div className={styles.foot}>
          <p className={`${styles.price} ${free ? styles.priceFree : ""}`}>{price(p.price)}</p>
          {owned ? (
            <button
              type="button"
              className={`${styles.cta} ${styles.ctaOwned}`}
              onClick={() => actions.download(p)}
              aria-label={t("product.download")}
              title={t("product.download")}
            >
              <FiDownload aria-hidden="true" />
            </button>
          ) : free ? (
            <button
              type="button"
              className={`${styles.cta} ${styles.ctaFree}`}
              onClick={() => actions.getFree(p)}
              aria-label={t("product.getFree")}
              title={t("product.getFree")}
            >
              <FiDownload aria-hidden="true" />
            </button>
          ) : inCart ? (
            <Link
              to="/cart"
              className={`${styles.cta} ${styles.ctaIn}`}
              aria-label={t("card.inCart")}
              title={t("card.inCart")}
            >
              <FiCheck aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              className={styles.cta}
              onClick={() => actions.addToCart(p)}
              aria-label={t("card.addToCart")}
              title={t("card.addToCart")}
            >
              <FiShoppingBag aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      {quick && <QuickView product={p} open={quick} onClose={() => setQuick(false)} />}
    </article>
  );
}
