import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/i18n";
import styles from "./Logo.module.scss";

/** D&S belgisi: burgundy kvadrat, ichida "tikuv" chizig'i (lekalo motivi) */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg className={styles.mark} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="var(--accent)" />
      <rect
        x="4.5" y="4.5" width="39" height="39" rx="8.5"
        fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="3 2.4"
      />
      <text
        x="24" y="29.4" textAnchor="middle" fill="#fff"
        fontFamily="'Playfair Display', Georgia, serif" fontWeight="700" fontSize="14.5"
      >
        D&amp;S
      </text>
    </svg>
  );
}

export function Logo({ light, compact }: { light?: boolean; compact?: boolean }) {
  const { t } = useI18n();
  return (
    <Link to="/" className={`${styles.logo} ${light ? styles.light : ""}`} aria-label="D&S">
      <LogoMark />
      {!compact && (
        <span className={styles.text}>
          <span className={styles.name}>D&amp;S</span>
          <span className={styles.tagline}>{t("brand.tagline")}</span>
        </span>
      )}
    </Link>
  );
}
