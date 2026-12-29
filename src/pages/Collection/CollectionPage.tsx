import { Navigate, useParams } from "react-router-dom";
import { PiSparkle } from "react-icons/pi";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { CollectionCards } from "@/components/CollectionCards/CollectionCards";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { ButtonLink } from "@/components/Button/Button";
import type { DictKey } from "@/i18n/dict";
import { useI18n } from "@/i18n/i18n";
import { collectionProducts, findCollection } from "@/utils/collections";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./CollectionPage.module.scss";

const SKETCH: Record<string, string> = { beginners: "tshirt", "summer-light": "dress", "winter-wardrobe": "coat", school: "shirt" };

/** /collections — barcha to'plamlar; /collections/:slug — bitta to'plam */
export default function CollectionPage() {
  const { slug } = useParams();
  const { t } = useI18n();
  const c = slug ? findCollection(slug) : undefined;
  const title = c ? t(`coll.${c.slug}.title` as DictKey) : t("coll.all");
  useDocumentTitle(title);

  if (slug && !c) return <Navigate to="/collections" replace />;

  if (!c) {
    return (
      <div className={styles.page}>
        <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: title }]} />
        <header className={styles.indexHead}>
          <p className="eyebrow">{t("coll.eyebrow")}</p>
          <h1>{title}</h1>
          <p>{t("coll.lead")}</p>
        </header>
        <CollectionCards />
      </div>
    );
  }

  const items = collectionProducts(c);
  const hero = items[0]?.images[0];

  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: t("common.home"), to: "/" },
          { label: t("coll.all"), to: "/collections" },
          { label: title },
        ]}
      />

      <section className={`${styles.banner} drawn`}>
        <div className={styles.bannerText}>
          <p className={styles.bannerEyebrow}>
            <PiSparkle aria-hidden="true" /> {t("coll.eyebrow")}
          </p>
          <h1>{title}</h1>
          <p className={styles.bannerLead}>{t(`coll.${c.slug}.text` as DictKey)}</p>
          <p className={styles.bannerCount}>{t("catalog.results", { n: items.length })}</p>
        </div>
        <span className={styles.bannerSketch} aria-hidden="true">
          <PatternSketch type={SKETCH[c.slug]} variant="lines" />
        </span>
        {hero && <img src={hero.replace(/w=\d+/, "w=900")} alt="" />}
      </section>

      {items.length > 0 ? (
        <div className={styles.grid}>
          {items.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <EmptyState title={t("coll.empty")} action={<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>} />
      )}

      <section className={styles.more} data-reveal>
        <p className="eyebrow">{t("coll.eyebrow")}</p>
        <h2>{t("coll.other")}</h2>
        <CollectionCards exclude={c.slug} />
      </section>
    </div>
  );
}
