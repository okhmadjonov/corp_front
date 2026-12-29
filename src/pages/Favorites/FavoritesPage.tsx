import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { ButtonLink } from "@/components/Button/Button";
import { Doodle } from "@/components/Doodle/Doodle";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { ProductCard } from "@/components/ProductCard/ProductCard";
import { ProductRail } from "@/components/ProductRail/ProductRail";
import { useI18n } from "@/i18n/i18n";
import { findProduct, type Product } from "@/mock/data";
import { useShop } from "@/store/shop";
import { recommend } from "@/utils/catalog";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "../Cart/CartPage.module.scss";
import grid from "../Catalog/Catalog.module.scss";

export default function FavoritesPage() {
  const { t } = useI18n();
  const shop = useShop();
  useDocumentTitle(t("favorites.title"));
  const items = shop.favorites.map((id) => findProduct(id)).filter((p): p is Product => p !== undefined);

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("favorites.title") }]} />
      <h1 className={styles.title}>
        {t("favorites.title")} {items.length > 0 && <span>{t("common.pcs", { n: items.length })}</span>}
      </h1>
      {items.length === 0 ? (
        <EmptyState
          art={<Doodle kind="heart" />}
          title={t("favorites.empty.title")}
          text={t("favorites.empty.text")}
          action={<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>}
        />
      ) : (
        <div className={`${grid.grid} ${grid.gridWide}`}>
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      <ProductRail
        eyebrow={t("common.picks")}
        title={t("common.popularPatterns")}
        products={recommend(shop.favorites)}
        moreTo="/catalog?sort=popular"
      />
    </div>
  );
}
