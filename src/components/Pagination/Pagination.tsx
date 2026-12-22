import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useI18n } from "@/i18n/i18n";
import styles from "./Pagination.module.scss";

interface Props {
  page: number; // 0 dan boshlanadi
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}

/** 1 … 4 5 [6] 7 8 … 20 */
function pageList(current: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  const pages = [...new Set([0, count - 1, current - 1, current, current + 1])]
    .filter((p) => p >= 0 && p < count)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export function Pagination({ page, total, pageSize, onChange }: Props) {
  const { t } = useI18n();
  const count = Math.ceil(total / pageSize);
  if (count <= 1) return null;

  const from = page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);

  return (
    <nav className={styles.wrap} aria-label="Sahifalar">
      <p className={styles.info}>
        {t("catalog.shown", { total, range: `${from}–${to}` })}
      </p>
      <div className={styles.pages}>
        <button
          type="button"
          className={styles.nav}
          disabled={page === 0}
          onClick={() => onChange(page - 1)}
          aria-label="Oldingi sahifa"
        >
          <FiChevronLeft aria-hidden="true" />
        </button>
        {pageList(page, count).map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className={styles.ellipsis}>
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              className={p === page ? `${styles.page} ${styles.current}` : styles.page}
              aria-current={p === page ? "page" : undefined}
              onClick={() => onChange(p)}
            >
              {p + 1}
            </button>
          ),
        )}
        <button
          type="button"
          className={styles.nav}
          disabled={page >= count - 1}
          onClick={() => onChange(page + 1)}
          aria-label="Keyingi sahifa"
        >
          <FiChevronRight aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
