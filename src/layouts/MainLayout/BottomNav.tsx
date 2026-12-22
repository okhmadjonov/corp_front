import { NavLink } from "react-router-dom";
import { FiGrid, FiHeart, FiHome, FiShoppingBag, FiUser } from "react-icons/fi";
import { useI18n } from "@/i18n/i18n";
import { useShop } from "@/store/shop";
import styles from "./BottomNav.module.scss";

/** Telefondagi pastki menyu */
export function BottomNav() {
  const { t } = useI18n();
  const shop = useShop();

  const items = [
    { to: "/", icon: FiHome, label: t("common.home"), end: true },
    { to: "/catalog", icon: FiGrid, label: t("header.catalog") },
    { to: "/cart", icon: FiShoppingBag, label: t("header.cart"), count: shop.cart.length },
    { to: "/favorites", icon: FiHeart, label: t("header.favorites"), count: shop.favorites.length },
    { to: shop.user ? "/profile" : "/login", icon: FiUser, label: shop.user ? t("header.profile") : t("header.login") },
  ];

  return (
    <nav className={styles.nav}>
      {items.map(({ to, icon: Icon, label, count, end }) => (
        <NavLink key={label} to={to} end={end} className={styles.item}>
          <span className={styles.icon}>
            <Icon aria-hidden="true" />
            {count ? <span className={styles.count}>{count}</span> : null}
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
