import { useEffect, useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { FiGrid, FiHeart, FiMenu, FiMoon, FiPhone, FiSearch, FiShoppingBag, FiSun, FiUser, FiX } from "react-icons/fi";
import { Logo } from "@/components/Logo/Logo";
import { useI18n } from "@/i18n/i18n";
import { ageOf, GENDERS, SEASONS, typeOf } from "@/mock/data";
import { useShop } from "@/store/shop";
import { catalogUrl, filterProducts } from "@/utils/catalog";
import { SUPPORT_PHONE, SUPPORT_TEL } from "@/utils/site";
import { useTheme } from "@/utils/theme";
import { CatalogDrawer } from "./CatalogDrawer";
import { LangSwitcher } from "./LangSwitcher";
import { MegaMenu } from "./MegaMenu";
import styles from "./Header.module.scss";

export function Header() {
  const { t, pick, price } = useI18n();
  const shop = useShop();
  const { theme, toggle } = useTheme();
  const themeLabel = theme === "dark" ? t("header.themeLight") : t("header.themeDark");
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // Menyu ochilgan sahifa kaliti: boshqa sahifaga o'tilsa o'zi yopiladi
  const [megaKey, setMegaKey] = useState<string | null>(null);
  const [drawerKey, setDrawerKey] = useState<string | null>(null);
  const megaOpen = megaKey === location.key;
  const drawerOpen = drawerKey === location.key;

  const [query, setQuery] = useState(params.get("q") ?? "");
  // qidiruv takliflari: 2+ harfdan, eng ko'pi 6 ta; sahifa almashsa yopiladi
  const [suggestKey, setSuggestKey] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const q = query.trim();
  const all = q.length >= 2 ? filterProducts({ q }) : [];
  const suggestions = all.slice(0, 6);
  const suggestOpen = suggestKey === location.key && suggestions.length > 0;
  const closeSuggest = () => {
    setSuggestKey(null);
    setActive(-1);
  };
  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!suggestOpen) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = suggestions.length;
      setActive((i) => (e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n));
    } else if (e.key === "Escape") {
      closeSuggest();
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      closeSuggest();
      navigate(`/p/${suggestions[active].slug}`);
    }
  };

  // pastga aylantirilganda header ixchamlashadi; gisterezis — chegarada "sakramasin"
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const onScroll = () => setCompact((c) => (c ? window.scrollY > 60 : window.scrollY > 220));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    closeSuggest();
    navigate(catalogUrl({ q: q || undefined }));
  };

  const firstName = shop.user?.fullName.split(" ")[0];

  return (
    <header className={`${styles.header} ${compact ? styles.compact : ""}`}>
      <div className={styles.topbar}>
        <div className={styles.container}>
          <nav className={styles.topLinks}>
            <Link to={catalogUrl({ price: "free" })}>{t("header.freePatterns")}</Link>
            <Link to={catalogUrl()}>{t("header.newPatterns")}</Link>
            <Link to="/#how">{t("header.howItWorks")}</Link>
            <a href={SUPPORT_TEL}>{t("header.help")}</a>
          </nav>
          <div className={styles.topRight}>
            <a className={styles.phone} href={SUPPORT_TEL}>
              <FiPhone aria-hidden="true" /> {SUPPORT_PHONE}
            </a>
            <LangSwitcher />
          </div>
        </div>
      </div>

      <div className={styles.bar}>
        <div className={`${styles.container} ${styles.barRow}`}>
          <button
            type="button"
            className={styles.burger}
            onClick={() => setDrawerKey(location.key)}
            aria-label={t("header.menu")}
          >
            <FiMenu aria-hidden="true" />
          </button>

          <Logo />

          <button
            type="button"
            className={`${styles.catalogBtn} ${megaOpen ? styles.catalogBtnOpen : ""}`}
            onClick={() => setMegaKey(megaOpen ? null : location.key)}
            aria-expanded={megaOpen}
          >
            {megaOpen ? <FiX aria-hidden="true" /> : <FiGrid aria-hidden="true" />}
            {t("header.catalog")}
          </button>

          <div
            className={styles.searchWrap}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeSuggest();
            }}
          >
            <form className={styles.search} onSubmit={onSearch} role="search">
              <FiSearch className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSuggestKey(location.key);
                  setActive(-1);
                }}
                onFocus={() => setSuggestKey(location.key)}
                onKeyDown={onSearchKey}
                placeholder={t("header.search")}
                aria-label={t("header.searchBtn")}
                role="combobox"
                aria-expanded={suggestOpen}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={suggestOpen && active >= 0 ? `${listId}-${active}` : undefined}
                autoComplete="off"
              />
              <button type="submit" className={styles.searchBtn}>
                {t("header.searchBtn")}
              </button>
            </form>
            {suggestOpen && (
              <ul className={styles.suggest} id={listId} role="listbox">
                {suggestions.map((p, i) => (
                  <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                    <Link
                      to={`/p/${p.slug}`}
                      className={i === active ? styles.suggestOn : undefined}
                      onClick={closeSuggest}
                      onMouseEnter={() => setActive(i)}
                    >
                      <img src={p.images[0]?.replace("w=800", "w=120")} alt="" loading="lazy" />
                      <span className={styles.suggestName}>
                        <span>{pick(p.name)}</span>
                        <small>
                          {typeOf(p.type) ? `${pick(typeOf(p.type).name)} · ` : ""}
                          {pick(ageOf(p.age).name)}
                        </small>
                      </span>
                      <span className={`${styles.suggestPrice} ${p.price === 0 ? styles.suggestFree : ""}`}>{price(p.price)}</span>
                    </Link>
                  </li>
                ))}
                <li role="presentation">
                  <Link to={catalogUrl({ q })} className={styles.suggestAll} onClick={closeSuggest} tabIndex={-1}>
                    {t("header.allResults", { n: all.length })}
                  </Link>
                </li>
              </ul>
            )}
          </div>

          <nav className={styles.icons}>
            <button
              type="button"
              className={`${styles.iconLink} ${styles.keep}`}
              onClick={toggle}
              aria-label={themeLabel}
              title={themeLabel}
            >
              <span className={styles.iconWrap}>{theme === "dark" ? <FiSun aria-hidden="true" /> : <FiMoon aria-hidden="true" />}</span>
            </button>
            <NavLink to="/favorites" className={styles.iconLink} aria-label={t("header.favorites")} title={t("header.favorites")}>
              <span className={styles.iconWrap}>
                <FiHeart aria-hidden="true" />
                {shop.favorites.length > 0 && <span className={styles.count}>{shop.favorites.length}</span>}
              </span>
            </NavLink>
            <NavLink to="/cart" className={`${styles.iconLink} ${styles.keep}`} aria-label={t("header.cart")} title={t("header.cart")}>
              <span className={styles.iconWrap}>
                <FiShoppingBag aria-hidden="true" />
                {shop.cart.length > 0 && <span className={styles.count}>{shop.cart.length}</span>}
              </span>
            </NavLink>
            <NavLink
              to={shop.user ? "/profile" : "/login"}
              className={styles.iconLink}
              aria-label={firstName ?? t("header.login")}
              title={firstName ?? t("header.login")}
            >
              <span className={styles.iconWrap}>
                <FiUser aria-hidden="true" />
              </span>
            </NavLink>
          </nav>
        </div>

        {megaOpen && <MegaMenu onClose={() => setMegaKey(null)} />}
      </div>

      <nav className={styles.quick}>
        <div className={styles.container}>
          {GENDERS.map((g) => (
            <Link key={g.slug} to={catalogUrl({ gender: g.slug })}>
              {pick(g.name)}
            </Link>
          ))}
          <span className={styles.quickSep} aria-hidden="true" />
          {SEASONS.map((s) => (
            <Link key={s.slug} to={catalogUrl({ season: s.slug })}>
              {pick(s.name)}
            </Link>
          ))}
          <span className={styles.quickSep} aria-hidden="true" />
          <Link to={catalogUrl({ price: "free" })} className={styles.quickAccent}>
            {t("header.freePatterns")}
          </Link>
        </div>
      </nav>

      <CatalogDrawer open={drawerOpen} onClose={() => setDrawerKey(null)} />
    </header>
  );
}
