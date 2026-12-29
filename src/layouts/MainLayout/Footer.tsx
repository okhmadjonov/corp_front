import { Link } from "react-router-dom";
import { FaInstagram, FaTelegramPlane } from "react-icons/fa";
import { FiArrowRight, FiClock, FiPhone } from "react-icons/fi";
import { Logo } from "@/components/Logo/Logo";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { useI18n } from "@/i18n/i18n";
import { GENDERS, SEASONS } from "@/mock/data";
import { catalogUrl } from "@/utils/catalog";
import { INSTAGRAM_URL, PAYMENTS_ON, SUPPORT_PHONE, SUPPORT_TEL, TELEGRAM_URL } from "@/utils/site";
import styles from "./Footer.module.scss";

export function Footer() {
  const { t, pick } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      {/* fondagi nozik lekalo chiziqlari */}
      <div className={`${styles.deco} drawn`} aria-hidden="true">
        <PatternSketch type="coat" variant="lines" />
      </div>
      <div className={styles.container}>
        {TELEGRAM_URL && (
          <div className={styles.tg}>
            <span className={styles.tgIcon}>
              <FaTelegramPlane aria-hidden="true" />
            </span>
            <div>
              <b>{t("footer.tgTitle")}</b>
              <p>{t("footer.tgText")}</p>
            </div>
            <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className={styles.tgBtn}>
              {t("footer.tgBtn")} <FiArrowRight aria-hidden="true" />
            </a>
          </div>
        )}
        <div className={styles.grid}>
          <div className={styles.about}>
            <Logo light />
            <p>{t("footer.about")}</p>
            {(TELEGRAM_URL || INSTAGRAM_URL) && (
              <div className={styles.social}>
                {TELEGRAM_URL && (
                  <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                    <FaTelegramPlane aria-hidden="true" />
                  </a>
                )}
                {INSTAGRAM_URL && (
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <FaInstagram aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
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
              <li>
                <Link to="/collections">{t("coll.all")}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3>{t("footer.buyers")}</h3>
            <ul>
              <li><Link to="/#how">{t("footer.howToBuy")}</Link></li>
              <li><Link to="/help/print">{t("footer.howToPrint")}</Link></li>
              <li><Link to="/help/measure">{t("footer.measure")}</Link></li>
              <li><Link to="/help/fabric">{t("footer.fabric")}</Link></li>
              <li><Link to="/help/faq">{t("footer.faq")}</Link></li>
              <li><Link to="/help/offer">{t("footer.offer")}</Link></li>
              <li><Link to="/help/privacy">{t("footer.privacy")}</Link></li>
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
            {PAYMENTS_ON && (
              <div className={styles.pay}>
                <span>Payme</span>
                <span>Click</span>
              </div>
            )}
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
