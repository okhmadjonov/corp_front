import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { FiDownload, FiLogOut, FiPackage, FiSettings } from "react-icons/fi";
import { Button, ButtonLink } from "@/components/Button/Button";
import { Doodle } from "@/components/Doodle/Doodle";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { useToast } from "@/components/Toast/toast";
import { useI18n } from "@/i18n/i18n";
import { LANG_LABELS, LANGS } from "@/i18n/types";
import { ageOf, findProduct, typeOf } from "@/mock/data";
import { useShop, type OrderStatus } from "@/store/shop";
import { useProductActions } from "@/store/useProductActions";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { formatPhone } from "@/utils/format";
import { ChangePasswordForm } from "./ChangePasswordForm";
import styles from "./ProfilePage.module.scss";

const TABS = ["purchases", "orders", "settings"] as const;
type Tab = (typeof TABS)[number];

const STATUS_CLASS: Record<OrderStatus, string> = {
  Pending: styles.pending,
  Paid: styles.paid,
  Cancelled: styles.cancelled,
  Failed: styles.cancelled,
};

export default function ProfilePage() {
  const { t, pick, price, lang, setLang } = useI18n();
  const shop = useShop();
  const toast = useToast();
  const actions = useProductActions();
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState<number | null>(null);

  const cancelOrder = async (n: number) => {
    if (!window.confirm(t("profile.cancelConfirm", { n }))) return;
    setCancelling(n);
    try {
      await shop.cancelOrder(n);
      toast.info(t("profile.orderCancelled"));
    } catch (err) {
      actions.fail(err);
    } finally {
      setCancelling(null);
    }
  };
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
            <button type="button" className={styles.logout} onClick={() => shop.logout()}>
              <FiLogOut aria-hidden="true" /> {t("auth.logout")}
            </button>
          </nav>
        </aside>

        <section className={styles.content}>
          <h1 className={styles.title}>{t(`profile.${tab}`)}</h1>

          {tab === "purchases" &&
            (shop.purchases.length === 0 ? (
              <EmptyState
                art={<Doodle kind="done" />}
                title={t("profile.noPurchases")}
                action={<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>}
              />
            ) : (
              <ul className={styles.purchases}>
                {shop.purchases.map((pu) => {
                  // lekalo saytdan olib tashlangan bo'lsa ham xarid ko'rinadi (live: nomi va rasmi xariddan)
                  const p = findProduct(pu.productId);
                  const name = p ? pick(p.name) : (pu.name ?? "");
                  const slug = p?.slug ?? pu.slug;
                  const image = (p?.images[0] ?? pu.image)?.replace("w=800", "w=200");
                  if (!p && !pu.name) return null;
                  return (
                    <li key={pu.productId}>
                      {slug ? (
                        <Link to={`/p/${slug}`} className={styles.thumb}>
                          <SmartImage src={image} alt="" ratio="3 / 4" />
                        </Link>
                      ) : (
                        <span className={styles.thumb}>
                          <SmartImage src={image} alt="" ratio="3 / 4" />
                        </span>
                      )}
                      <div className={styles.pInfo}>
                        {slug ? <Link to={`/p/${slug}`}>{name}</Link> : <b>{name}</b>}
                        {p && (
                          <span>
                            {pick(ageOf(p.age).name)} · {pick(typeOf(p.type).name)}
                          </span>
                        )}
                        <span className={pu.source === "Free" ? styles.srcFree : styles.srcOrder}>
                          {pu.source === "Free" ? t("common.free") : new Date(pu.createdAt).toLocaleDateString("ru-RU")}
                        </span>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<FiDownload />}
                        onClick={() => actions.download({ id: pu.productId })}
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
                art={<Doodle kind="cart" />}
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
                        const name = p ? pick(p.name) : (i.name ?? "");
                        const slug = p?.slug ?? i.slug;
                        const image = (p?.images[0] ?? i.image)?.replace("w=800", "w=160");
                        if (!p && !i.name) return null;
                        const thumb = <SmartImage src={image} alt={name} ratio="3 / 4" />;
                        return slug ? (
                          <Link key={i.productId} to={`/p/${slug}`} title={name}>
                            {thumb}
                          </Link>
                        ) : (
                          <span key={i.productId} title={name}>
                            {thumb}
                          </span>
                        );
                      })}
                    </div>
                    <footer>
                      <span>
                        {t("cart.total")}: <b>{price(o.total)}</b>
                      </span>
                      {o.status === "Pending" && (
                        <div className={styles.orderActions}>
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={cancelling === o.number}
                            onClick={() => cancelOrder(o.number)}
                          >
                            {t("profile.cancelOrder")}
                          </Button>
                          {shop.markPaid && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                shop.markPaid?.(o.number);
                                toast.success(t("profile.paidNow"), {
                                  label: t("profile.purchases"),
                                  to: "/profile",
                                });
                              }}
                            >
                              {t("profile.demoPay")}
                            </Button>
                          )}
                        </div>
                      )}
                    </footer>
                  </li>
                ))}
              </ul>
            ))}

          {tab === "settings" && (
            <div className={styles.settingsGroup}>
              <form
                className={styles.settings}
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (name.trim().length < 2) return;
                  setSaving(true);
                  try {
                    await shop.updateName(name.trim());
                    toast.success(t("profile.saved"));
                  } catch (err) {
                    actions.fail(err);
                  } finally {
                    setSaving(false);
                  }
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
                <Button type="submit" loading={saving}>
                  OK
                </Button>
              </form>
              <hr className={styles.settingsDivider} />
              <ChangePasswordForm />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
