import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiCheckCircle, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button, ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { useI18n } from "@/i18n/i18n";
import { ageOf, findProduct, typeOf, type Product } from "@/mock/data";
import { useShop } from "@/store/shop";
import { useProductActions } from "@/store/useProductActions";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./CartPage.module.scss";

export default function CartPage() {
  const { t, pick, price } = useI18n();
  const shop = useShop();
  const navigate = useNavigate();
  const actions = useProductActions();
  const [created, setCreated] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  useDocumentTitle(t("cart.title"));

  const items = shop.cart.map((id) => findProduct(id)).filter((p): p is Product => p !== undefined);
  const total = items.reduce((sum, p) => sum + p.price, 0);

  const checkout = async () => {
    if (!shop.user) {
      navigate("/login?next=/cart");
      return;
    }
    setBusy(true);
    try {
      setCreated(await shop.checkout());
    } catch (e) {
      actions.fail(e);
    } finally {
      setBusy(false);
    }
  };

  if (created) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={<FiCheckCircle />}
          title={t("cart.orderCreated", { n: created })}
          text={t("cart.orderCreatedText")}
          action={<ButtonLink to="/profile?tab=orders">{t("profile.orders")}</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: t("cart.title") }]} />
      <h1 className={styles.title}>
        {t("cart.title")} {items.length > 0 && <span>{t("common.pcs", { n: items.length })}</span>}
      </h1>

      {items.length === 0 ? (
        <EmptyState
          icon={<FiShoppingBag />}
          title={t("cart.empty.title")}
          text={t("cart.empty.text")}
          action={<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>}
        />
      ) : (
        <div className={styles.layout}>
          <ul className={styles.list}>
            {items.map((p) => (
              <li key={p.id} className={styles.item}>
                <Link to={`/p/${p.slug}`} className={styles.thumb}>
                  <SmartImage src={p.images[0]?.replace("w=800", "w=240")} alt="" ratio="3 / 4" />
                </Link>
                <div className={styles.itemInfo}>
                  <Link to={`/p/${p.slug}`} className={styles.itemName}>
                    {pick(p.name)}
                  </Link>
                  <p className={styles.itemMeta}>
                    {pick(ageOf(p.age).name)} · {pick(typeOf(p.type).name)}
                  </p>
                  <p className={styles.itemMeta}>{t("card.sizes", { sizes: p.sizeRange })} · PDF</p>
                </div>
                <div className={styles.itemSide}>
                  <b>{price(p.price)}</b>
                  <button type="button" className={styles.remove} onClick={() => shop.removeFromCart(p.id).catch(actions.fail)}>
                    <FiTrash2 aria-hidden="true" /> {t("cart.remove")}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className={styles.summary}>
            <h2>{t("cart.summary")}</h2>
            <div className={styles.row}>
              <span>{t("cart.items", { n: items.length })}</span>
              <span>{price(total)}</span>
            </div>
            <div className={`${styles.row} ${styles.total}`}>
              <span>{t("cart.total")}</span>
              <span>{price(total)}</span>
            </div>
            <Button size="lg" block onClick={checkout} loading={busy}>
              {t("cart.checkout")}
            </Button>
            {!shop.user && <p className={styles.note}>{t("cart.loginToCheckout")}</p>}
            <div className={styles.pay}>
              <span className={styles.payme}>Payme</span>
              <span className={styles.click}>Click</span>
            </div>
            <p className={styles.note}>{t("cart.paymentNote")}</p>
          </aside>
        </div>
      )}
    </div>
  );
}
