import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { FiDownload, FiLogOut, FiPackage, FiSettings, FiShoppingBag } from "react-icons/fi";
import { Button, ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { useToast } from "@/components/Toast/toast";
import { useI18n } from "@/i18n/i18n";
import { LANG_LABELS, LANGS } from "@/i18n/types";
import { ageOf, findProduct, typeOf } from "@/mock/data";
import { useShop, type OrderStatus } from "@/store/shop";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { formatPhone } from "@/utils/format";
import styles from "./ProfilePage.module.scss";

const TABS = ["purchases", "orders", "settings"] as const;
type Tab = (typeof TABS)[number];

const STATUS_CLASS: Record<OrderStatus, string> = {
  Pending: styles.pending,
  Paid: styles.paid,
  Cancelled: styles.cancelled,
};

export default function ProfilePage() {
  const { t, pick, price, lang, setLang } = useI18n();
  const shop = useShop();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const tab: Tab = TABS.includes(params.get("tab") as Tab) ? (params.get("tab") as Tab) : "purchases";
  const [name, setName] = useState(shop.user?.fullName ?? "");
  useDocumentTitle(t("profile.title"));

  if (!shop.user) return <Navigate to="/login?next=/profile" replace />;

  const icons = { purchases: FiDownload, orders: FiPackage, settings: FiSettings };
  const initials = shop.user.fullName
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <aside className={styles.aside}>
          <div className={styles.user}>
            <span className={styles.avatar}>{initials}</span>
            <div>
              <b>{shop.user.fullName}</b>
              <span>+998 {formatPhone(shop.user.phone.slice(3))}</span>
            </div>
          </div>
          <nav className={styles.tabs}>
            {TABS.map((k) => {
              const Icon = icons[k];
              return (
                <button
                  key={k}
                  type="button"
                  className={tab === k ? styles.tabOn : undefined}
                  onClick={() => setParams(k === "purchases" ? {} : { tab: k })}
                >
                  <Icon aria-hidden="true" /> {t(`profile.${k}`)}
                  {k === "purchases" && shop.purchases.length > 0 && <span>{shop.purchases.length}</span>}
                  {k === "orders" && shop.orders.length > 0 && <span>{shop.orders.length}</span>}
                </button>
              );
            })}
            <button type="button" className={styles.logout} onClick={shop.logout}>
              <FiLogOut aria-hidden="true" /> {t("auth.logout")}
            </button>
          </nav>
        </aside>

        <section className={styles.content}>
          <h1 className={styles.title}>{t(`profile.${tab}`)}</h1>

          {tab === "purchases" &&
            (shop.purchases.length === 0 ? (
              <EmptyState
                icon={<FiDownload />}
                title={t("profile.noPurchases")}
                action={<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>}
              />
            ) : (
              <ul className={styles.purchases}>
                {shop.purchases.map((pu) => {
                  const p = findProduct(pu.productId);
                  if (!p) return null;
                  return (
                    <li key={pu.productId}>
                      <Link to={`/p/${p.slug}`} className={styles.thumb}>
                        <SmartImage src={p.images[0].replace("w=800", "w=200")} alt="" ratio="3 / 4" />
                      </Link>
                      <div className={styles.pInfo}>
                        <Link to={`/p/${p.slug}`}>{pick(p.name)}</Link>
                        <span>
                          {pick(ageOf(p.age).name)} · {pick(typeOf(p.type).name)}
                        </span>
                        <span className={pu.source === "Free" ? styles.srcFree : styles.srcOrder}>
                          {pu.source === "Free" ? t("common.free") : new Date(pu.createdAt).toLocaleDateString("ru-RU")}
                        </span>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<FiDownload />}
                        onClick={() => toast.info(t("profile.downloadStarted"))}
                      >
                        {t("product.download")}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ))}

          {tab === "orders" &&
            (shop.orders.length === 0 ? (
              <EmptyState
                icon={<FiShoppingBag />}
                title={t("profile.noOrders")}
                action={<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>}
              />
            ) : (
              <ul className={styles.orders}>
                {shop.orders.map((o) => (
                  <li key={o.number} className={styles.order}>
                    <header>
                      <div>
                        <b>{t("profile.order", { n: o.number })}</b>
                        <span>{new Date(o.createdAt).toLocaleString("ru-RU")}</span>
                      </div>
                      <span className={`${styles.status} ${STATUS_CLASS[o.status]}`}>
                        {t(`profile.status.${o.status}`)}
                      </span>
                    </header>
                    <div className={styles.orderItems}>
                      {o.items.map((i) => {
                        const p = findProduct(i.productId);
                        return p ? (
                          <Link key={i.productId} to={`/p/${p.slug}`} title={pick(p.name)}>
                            <SmartImage src={p.images[0].replace("w=800", "w=160")} alt={pick(p.name)} ratio="3 / 4" />
                          </Link>
                        ) : null;
                      })}
                    </div>
                    <footer>
                      <span>
                        {t("cart.total")}: <b>{price(o.total)}</b>
                      </span>
                      {o.status === "Pending" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            shop.markPaid(o.number);
                            toast.success(t("profile.paidNow"), {
                              label: t("profile.purchases"),
                              to: "/profile",
                            });
                          }}
                        >
                          {t("profile.demoPay")}
                        </Button>
                      )}
                    </footer>
                  </li>
                ))}
              </ul>
            ))}

          {tab === "settings" && (
            <form
              className={styles.settings}
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim().length >= 2) shop.updateName(name.trim());
              }}
            >
              <label>
                {t("auth.fullName")}
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                {t("auth.phone")}
                <input value={`+998 ${formatPhone(shop.user.phone.slice(3))}`} disabled />
              </label>
              <fieldset>
                <legend>{t("profile.language")}</legend>
                <div className={styles.langs}>
                  {LANGS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      className={l === lang ? styles.langOn : undefined}
                      onClick={() => setLang(l)}
                    >
                      {LANG_LABELS[l].name}
                    </button>
                  ))}
                </div>
              </fieldset>
              <Button type="submit">OK</Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
