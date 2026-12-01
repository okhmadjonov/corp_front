import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import styles from "./Section.module.scss";

interface Props {
  title: string;
  subtitle?: string;
  moreTo?: string;
  moreLabel?: string;
  /** "Hammasi" o'rniga boshqa element (masalan tozalash tugmasi) */
  action?: ReactNode;
  children: ReactNode;
}

/** Bo'lim: chapda sarlavha, o'ngda "Hammasi" havolasi */
export function Section({ title, subtitle, moreTo, moreLabel = "Hammasi", action, children }: Props) {
  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <div>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {action ??
          (moreTo && (
            <Link to={moreTo} className={styles.more}>
              {moreLabel} <FiArrowRight aria-hidden="true" />
            </Link>
          ))}
      </div>
      {children}
    </section>
  );
}
