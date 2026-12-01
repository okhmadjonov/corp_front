import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  FiArrowUp,
  FiChevronDown,
  FiGrid,
  FiHeart,
  FiHome,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiUser,
  FiX,
} from "react-icons/fi";
import { TbHanger, TbScissors } from "react-icons/tb";
import { catalogApi } from "@/api/catalog";
import { Drawer } from "@/components/Drawer/Drawer";
import { ToastProvider } from "@/components/Toast/ToastProvider";
import { useAuth } from "@/features/auth/useAuth";
import { useFavorites } from "@/features/favorites/useFavorites";
import { SearchBox } from "@/features/search/SearchBox";
import logo from "@/assets/logo.svg";
import logoWhite from "@/assets/logo-white.svg";
import styles from "./MainLayout.module.scss";

const NAV = [
  { to: "/", label: "Bosh sahifa", end: true },
  { to: "/clothes", label: "Kiyimlar" },
  { to: "/patterns", label: "Patternlar" },
];

/** Root marshrut: bildirishnomalar va scroll tiklanishi butun sayt uchun */
export default function MainLayout() {
  return (
    <ToastProvider>
      <ScrollRestoration />
      <Shell />
    </ToastProvider>
  );
}

function Shell() {
  const { user, loading, logout } = useAuth();
  const { count: favCount } = useFavorites();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);

  // sahifa almashsa menyu va qidiruv yopiladi (render paytida — effektsiz)
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 4);
      setShowTop(window.scrollY > 900);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const genders = useQuery({
    queryKey: ["catalog", "genders"],
    queryFn: catalogApi.genders,
    staleTime: 5 * 60 * 1000,
  });

  const navClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.navLink} ${styles.navActive}` : styles.navLink;

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Asosiy qismga o'tish
      </a>

      {/* ---------- sarlavha ---------- */}
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
        <div className={styles.inner}>
          <button
            type="button"
            className={`${styles.iconBtn} ${styles.burger}`}
            onClick={() => setMenuOpen(true)}
            aria-label="Menyuni ochish"
          >
            <FiMenu aria-hidden="true" />
          </button>

          <Link to="/" className={styles.logo} aria-label="sololearn.uz — bosh sahifa">
            <img src={logo} alt="sololearn.uz" />
          </Link>

          <nav className={styles.nav} aria-label="Asosiy menyu">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.search}>
            <SearchBox />
          </div>

          <div className={styles.icons}>
            <button
              type="button"
              className={`${styles.iconBtn} ${styles.searchToggle}`}
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? "Qidiruvni yopish" : "Qidirish"}
              aria-expanded={searchOpen}
            >
              {searchOpen ? <FiX aria-hidden="true" /> : <FiSearch aria-hidden="true" />}
            </button>

            <Link
              to="/favorites"
              className={`${styles.iconBtn} ${styles.hideMobile}`}
              aria-label={favCount ? `Sevimlilar (${favCount})` : "Sevimlilar"}
              title="Sevimlilar"
            >
              <FiHeart aria-hidden="true" />
              {favCount > 0 && <span className={styles.count}>{favCount > 99 ? "99+" : favCount}</span>}
            </Link>

            {!loading &&
              (user ? (
                <UserMenu name={user.full_name} login={user.login} onLogout={logout} />
              ) : (
                <Link to="/login" className={styles.loginLink}>
                  <FiUser aria-hidden="true" />
                  <span>Kirish</span>
                </Link>
              ))}
          </div>
        </div>

        {searchOpen && (
          <div className={styles.mobileSearch}>
            <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
          </div>
        )}
      </header>

      {/* ---------- telefon menyusi ---------- */}
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} title="Menyu" side="left">
        <nav className={styles.drawerNav} aria-label="Menyu">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={navClass}>
              {n.label}
            </NavLink>
          ))}
          {genders.data && genders.data.length > 0 && (
            <>
              <span className={styles.drawerTitle}>Kim uchun</span>
              {genders.data.map((g) => (
                <Link key={g.id} to={`/clothes?gender=${g.id}`} className={styles.navLink}>
                  {g.name}
                </Link>
              ))}
            </>
          )}
          <span className={styles.drawerTitle}>Akkaunt</span>
          {user ? (
            <>
              <NavLink to="/profile" className={navClass}>
                Profil
              </NavLink>
              <NavLink to="/favorites" className={navClass}>
                Sevimlilar {favCount > 0 && <span className={styles.inlineCount}>{favCount}</span>}
              </NavLink>
              <button type="button" className={styles.navLink} onClick={logout}>
                Chiqish
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Kirish
              </NavLink>
              <NavLink to="/register" className={navClass}>
                Ro'yxatdan o'tish
              </NavLink>
            </>
          )}
        </nav>
      </Drawer>

      <main id="main" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      {/* ---------- footer ---------- */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <Link to="/" className={styles.footerLogo}>
              <img src={logoWhite} alt="sololearn.uz" />
            </Link>
            <p>
              Ayollar, erkaklar va bolalar uchun tayyor kiyimlar hamda ularni o'zingiz tikishingiz uchun
              andozalar katalogi.
            </p>
          </div>

          <div className={styles.footerCol}>
            <h4>Katalog</h4>
            <Link to="/clothes">Kiyimlar</Link>
            <Link to="/patterns">Patternlar</Link>
            <Link to="/clothes?sort=popular">Ommabop kiyimlar</Link>
          </div>

          {genders.data && genders.data.length > 0 && (
            <div className={styles.footerCol}>
              <h4>Kim uchun</h4>
              {genders.data.map((g) => (
                <Link key={g.id} to={`/clothes?gender=${g.id}`}>
                  {g.name}
                </Link>
              ))}
            </div>
          )}

          <div className={styles.footerCol}>
            <h4>Akkaunt</h4>
            {user ? (
              <>
                <Link to="/profile">Profil</Link>
                <Link to="/favorites">Sevimlilar</Link>
              </>
            ) : (
              <>
                <Link to="/login">Kirish</Link>
                <Link to="/register">Ro'yxatdan o'tish</Link>
              </>
            )}
          </div>
        </div>

        <div className={styles.copy}>© {new Date().getFullYear()} sololearn.uz</div>
      </footer>

      {/* ---------- telefondagi pastki menyu ---------- */}
      <nav className={styles.bottomNav} aria-label="Tezkor menyu">
        <NavLink to="/" end className={({ isActive }) => (isActive ? styles.bnActive : undefined)}>
          <FiHome aria-hidden="true" />
          <span>Asosiy</span>
        </NavLink>
        <NavLink to="/clothes" className={({ isActive }) => (isActive ? styles.bnActive : undefined)}>
          <TbHanger aria-hidden="true" />
          <span>Kiyimlar</span>
        </NavLink>
        <NavLink to="/patterns" className={({ isActive }) => (isActive ? styles.bnActive : undefined)}>
          <TbScissors aria-hidden="true" />
          <span>Patternlar</span>
        </NavLink>
        <NavLink to="/favorites" className={({ isActive }) => (isActive ? styles.bnActive : undefined)}>
          <span className={styles.bnIcon}>
            <FiHeart aria-hidden="true" />
            {favCount > 0 && <span className={styles.count}>{favCount > 99 ? "99+" : favCount}</span>}
          </span>
          <span>Sevimlilar</span>
        </NavLink>
        <NavLink
          to={user ? "/profile" : "/login"}
          className={({ isActive }) => (isActive ? styles.bnActive : undefined)}
        >
          {user ? <FiUser aria-hidden="true" /> : <FiGrid aria-hidden="true" />}
          <span>{user ? "Profil" : "Kirish"}</span>
        </NavLink>
      </nav>

      {showTop && (
        <button
          type="button"
          className={styles.toTop}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Tepaga qaytish"
        >
          <FiArrowUp aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function UserMenu({ name, login, onLogout }: { name: string; login: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={styles.userMenu} ref={ref}>
      <button
        type="button"
        className={styles.userBtn}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={styles.avatar} aria-hidden="true">
          {name.trim().charAt(0).toUpperCase()}
        </span>
        <span className={styles.userName}>{name.split(" ")[0]}</span>
        <FiChevronDown className={styles.chevron} aria-hidden="true" />
      </button>
      {open && (
        <div className={styles.dropdown} role="menu">
          <div className={styles.dropdownHead}>
            <strong>{name}</strong>
            <span>@{login}</span>
          </div>
          <Link to="/profile" role="menuitem">
            <FiUser aria-hidden="true" /> Profil
          </Link>
          <Link to="/favorites" role="menuitem">
            <FiHeart aria-hidden="true" /> Sevimlilar
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <FiLogOut aria-hidden="true" /> Chiqish
          </button>
        </div>
      )}
    </div>
  );
}
