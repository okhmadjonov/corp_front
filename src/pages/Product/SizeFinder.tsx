import { useId } from "react";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";
import { PiRuler } from "react-icons/pi";
import { useI18n } from "@/i18n/i18n";
import type { FitBy, FitResult } from "@/utils/sizes";
import styles from "./ProductPage.module.scss";

interface Props {
  by: FitBy;
  value: string;
  onChange: (v: string) => void;
  result: FitResult | null;
  range: string;
}

/** "O'lchamingizni toping": ko'krak aylanasi (kattalar) yoki bo'y (bolalar) → taxminiy o'lcham */
export function SizeFinder({ by, value, onChange, result, range }: Props) {
  const { t } = useI18n();
  const id = useId();

  return (
    <details className={styles.finder}>
      <summary>
        <PiRuler aria-hidden="true" /> {t("size.title")}
      </summary>
      <div className={styles.finderBody}>
        <label htmlFor={id}>{by === "bust" ? t("size.bust") : t("size.height")}</label>
        <div className={styles.finderRow}>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={by === "bust" ? 60 : 45}
            max={by === "bust" ? 170 : 190}
            placeholder={by === "bust" ? "96" : "116"}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <span>{t("size.cm")}</span>
        </div>
        {result && (
          <p className={`${styles.finderResult} ${result.inRange ? "" : styles.finderOut}`} aria-live="polite">
            {result.inRange ? <FiCheckCircle aria-hidden="true" /> : <FiAlertCircle aria-hidden="true" />}
            <span>
              <b>{t("size.result", { n: result.size })}</b>
              {result.inRange ? t("size.inRange") : t("size.outRange", { range })}
            </span>
          </p>
        )}
        <p className={styles.finderNote}>
          {t("size.note")} <Link to="/help/measure">{t("size.howTo")}</Link>
        </p>
      </div>
    </details>
  );
}
