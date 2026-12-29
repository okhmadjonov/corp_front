import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck, FiDownload, FiHeart, FiShoppingBag } from "react-icons/fi";
import { Button } from "@/components/Button/Button";
import { Drawer } from "@/components/Drawer/Drawer";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { useI18n } from "@/i18n/i18n";
import { ageOf, genderOf, GENDERS, isNew, SEASONS, typeOf, type Product } from "@/mock/data";
import { useShop } from "@/store/shop";
import { useProductActions } from "@/store/useProductActions";
import { sizeSteps } from "@/utils/sizes";
import styles from "./QuickView.module.scss";

/** Kartochkadan sahifaga o'tmasdan: rasm, chizma, o'lchamlar, narx va asosiy tugma */
export function QuickView({ product: p, open, onClose }: { product: Product; open: boolean; onClose: () => void }) {
  const { t, pick, price } = useI18n();
  const shop = useShop();
  const actions = useProductActions();
  const free = p.price === 0;
  const owned = shop.isOwned(p.id);
  const inCart = shop.inCart(p.id);
  const favorite = shop.isFavorite(p.id);
  const type = typeOf(p.type);
  const gender = GENDERS.find((g) => g.slug === genderOf(p));
  const sizes = sizeSteps(p.sizeRange);
  const description = pick(p.description);

  return (
    <Drawer open={open} onClose={onClose} title={t("quick.title")} side="center">
      <div className={styles.wrap}>
        <div className={styles.media}>
          <SmartImage src={p.images[0]} alt={pick(p.name)} ratio="3 / 4" />
          <span className={styles.sketch}>
            <PatternSketch type={p.type} caption={p.sizeRange} fit="meet" />
          </span>
        </div>

        <div className={styles.info}>
          <div className={styles.badges}>
            {free && <span className={`${styles.badge} ${styles.free}`}>{t("common.free")}</span>}
            {isNew(p) && <span className={styles.badge}>{t("common.new")}</span>}
          </div>
          <p className={styles.meta}>
            {gender ? pick(gender.name) : ""} · {type ? pick(type.name) : ""} · {pick(ageOf(p.age).name)}
          </p>
          <h3 className={styles.name}>{pick(p.name)}</h3>
          <p className={`${styles.price} ${free ? styles.priceFree : ""}`}>{price(p.price)}</p>

          <div className={styles.row}>
            <span>{t("product.sizes")}</span>
            {sizes.length > 0 ? (
              <ul className={styles.sizes}>
                {sizes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            ) : (
              <b>{p.sizeRange}</b>
            )}
          </div>
          <div className={styles.row}>
            <span>{t("product.season")}</span>
            <b>
              {SEASONS.filter((s) => p.seasons.includes(s.slug))
                .map((s) => pick(s.name))
                .join(", ")}
            </b>
          </div>

          {description && <p className={styles.desc}>{description}</p>}

          <div className={styles.actions}>
            {owned ? (
              <Button block icon={<FiDownload />} onClick={() => actions.download(p)}>
                {t("product.download")}
              </Button>
            ) : free ? (
              <Button block icon={<FiDownload />} onClick={() => actions.getFree(p)}>
                {t("product.getFree")}
              </Button>
            ) : inCart ? (
              <Link to="/cart" className={styles.inCart} onClick={onClose}>
                <FiCheck aria-hidden="true" /> {t("product.inCart")}
              </Link>
            ) : (
              <Button block icon={<FiShoppingBag />} onClick={() => actions.addToCart(p)}>
                {t("product.buy")}
              </Button>
            )}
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

          <Link to={`/p/${p.slug}`} className={styles.more} onClick={onClose}>
            {t("quick.more")} <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Drawer>
  );
}
