import { useId, useState, type ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";
import styles from "./Accordion.module.scss";

export function Accordion({
  title,
  children,
  defaultOpen,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const id = useId();

  return (
    <div className={styles.item}>
      <button
        type="button"
        className={styles.head}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {title}
        <FiChevronDown className={open ? `${styles.icon} ${styles.open}` : styles.icon} aria-hidden="true" />
      </button>
      <div id={id} className={styles.body} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
