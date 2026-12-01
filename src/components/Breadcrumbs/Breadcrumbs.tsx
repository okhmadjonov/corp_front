import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import styles from "./Breadcrumbs.module.scss";

export interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className={styles.crumbs} aria-label="Yo'l">
      <ol>
        {items.map((c, i) => (
          <li key={i}>
            {i > 0 && <FiChevronRight className={styles.sep} aria-hidden="true" />}
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
