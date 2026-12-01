import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { FiInbox } from "react-icons/fi";
import styles from "./StateMessage.module.scss";

interface Props {
  title: string;
  text?: ReactNode;
  icon?: IconType;
  /** tugma yoki havola */
  action?: ReactNode;
  compact?: boolean;
}

/** Bo'sh holat, xato yoki "topilmadi" xabari */
export function StateMessage({ title, text, icon: Icon = FiInbox, action, compact }: Props) {
  return (
    <div className={`${styles.box} ${compact ? styles.compact : ""}`}>
      <span className={styles.icon}>
        <Icon aria-hidden="true" />
      </span>
      <h3 className={styles.title}>{title}</h3>
      {text && <p className={styles.text}>{text}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
