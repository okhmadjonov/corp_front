import { Link } from "react-router-dom";
import { FaInstagram, FaTelegramPlane } from "react-icons/fa";
import { FiClock, FiPhone } from "react-icons/fi";
import { Logo } from "@/components/Logo/Logo";
import { useI18n } from "@/i18n/i18n";
import { GENDERS, SEASONS } from "@/mock/data";
import { catalogUrl } from "@/utils/catalog";
import { SUPPORT_PHONE, SUPPORT_TEL } from "@/utils/site";
import styles from "./Footer.module.scss";

export function Footer() {
  const { t, pick } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.about}>
            <Logo light />
            <p>{t("footer.about")}</p>
            <div className={styles.social}>
              <a href="#" aria-label="Telegram">
                <FaTelegramPlane aria-hidden="true" />
              </a>
              <a href="#" aria-label="Instagram">
                <FaInstagram aria-hidden="true" />
              </a>
            </div>
          </div>

          <div>
            <h3>{t("footer.catalog")}</h3>
            <ul>
              {GENDERS.map((g) => (
                <li key={g.slug}>
                  <Link to={catalogUrl({ gender: g.slug })}>{pick(g.name)}</Link>
                </li>
              ))}
              {SEASONS.slice(0, 2).map((s) => (
                <li key={s.slug}>
                  <Link to={catalogUrl({ season: s.slug })}>{pick(s.name)}</Link>
                </li>
              ))}
              <li>
                <Link to={catalogUrl({ price: "free" })}>{t("header.freePatterns")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>{t("footer.buyers")}</h3>
            <ul>
              <li><Link to="/#how">{t("footer.howToBuy")}</Link></li>
              <li><Link to="/#how">{t("footer.howToPrint")}</Link></li>
              <li><a href="#">{t("footer.faq")}</a></li>
              <li><a href="#">{t("footer.offer")}</a></li>
              <li><a href="#">{t("footer.privacy")}</a></li>
            </ul>
          </div>

          <div>
            <h3>{t("footer.contacts")}</h3>
            <a className={styles.phone} href={SUPPORT_TEL}>
              <FiPhone aria-hidden="true" /> {SUPPORT_PHONE}
            </a>
            <p className={styles.hours}>
              <FiClock aria-hidden="true" /> {t("footer.workHours")}
            </p>
            <div className={styles.pay}>
              <span>Payme</span>
              <span>Click</span>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© {year} D&amp;S. {t("footer.rights")}</span>
          {import.meta.env.VITE_TEST_SITE !== "false" && <span>{t("testSite.footer")}</span>}
        </div>
      </div>
    </footer>
  );
}
