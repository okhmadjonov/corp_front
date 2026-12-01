import { Link } from "react-router-dom";
import { FiChevronRight, FiClock, FiHeart, FiLogOut } from "react-icons/fi";
import { TbScissors } from "react-icons/tb";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button } from "@/components/Button/Button";
import { useAuth } from "@/features/auth/useAuth";
import { useFavorites } from "@/features/favorites/useFavorites";
import { RecentlyViewed } from "@/features/recent/RecentlyViewed";
import { useRecentlyViewed } from "@/features/recent/recentStore";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./ProfilePage.module.scss";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { ids } = useFavorites();
  const recent = useRecentlyViewed();
  useDocumentTitle("Profil");

  if (!user) return null;

  const cards = [
    {
      to: "/favorites",
      icon: FiHeart,
      value: ids?.clothes_ids.length,
      label: "Sevimli kiyimlar",
    },
    {
      to: "/favorites?tab=patterns",
      icon: TbScissors,
      value: ids?.pattern_ids.length,
      label: "Sevimli patternlar",
    },
    {
      to: "#recent",
      icon: FiClock,
      value: recent.length,
      label: "Yaqinda ko'rilgan",
    },
  ];

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: "Bosh sahifa", to: "/" }, { label: "Profil" }]} />

      <header className={styles.header}>
        <span className={styles.avatar} aria-hidden="true">
          {user.full_name.trim().charAt(0).toUpperCase()}
        </span>
        <div className={styles.who}>
          <h1>{user.full_name}</h1>
          <p>@{user.login}</p>
        </div>
        <Button variant="secondary" icon={<FiLogOut />} onClick={logout} className={styles.logout}>
          Chiqish
        </Button>
      </header>

      <div className={styles.cards}>
        {cards.map(({ to, icon: Icon, value, label }) => {
          const body = (
            <>
              <span className={styles.cardIcon}>
                <Icon aria-hidden="true" />
              </span>
              <span className={styles.cardText}>
                <b className="num">{value ?? "—"}</b>
                <span>{label}</span>
              </span>
              <FiChevronRight className={styles.cardArrow} aria-hidden="true" />
            </>
          );
          return to.startsWith("#") ? (
            <a key={label} href={to} className={styles.card}>
              {body}
            </a>
          ) : (
            <Link key={label} to={to} className={styles.card}>
              {body}
            </Link>
          );
        })}
      </div>

      <div id="recent">
        <RecentlyViewed />
      </div>
    </div>
  );
}
