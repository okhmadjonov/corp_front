import type { ReactNode } from "react";
import styles from "./EmptyState.module.scss";

interface Props {
  icon?: ReactNode;
  /** ikonka o'rniga katta chizma (Doodle) */
  art?: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, art, title, text, action }: Props) {
  return (
    <div className={styles.empty}>
      {art ? <div className={styles.art}>{art}</div> : icon && <span className={styles.icon}>{icon}</span>}
      <h2 className={styles.title}>{title}</h2>
      {text && <p className={styles.text}>{text}</p>}
      {action}
    </div>
  );
}
