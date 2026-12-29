import { NavLink, Navigate, useParams } from "react-router-dom";
import { FiAlertCircle, FiChevronDown, FiPhone } from "react-icons/fi";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { useI18n } from "@/i18n/i18n";
import { toCyrillic } from "@/i18n/translit";
import { SUPPORT_PHONE, SUPPORT_TEL } from "@/utils/site";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { HELP, HELP_KEYS, type HelpDoc, type HelpKey } from "./content";
import styles from "./HelpPage.module.scss";

/** uz-Cyrl uchun uz matnini o'giramiz; {phone} — raqam */
function useDocs(): Record<HelpKey, HelpDoc> {
  const { lang } = useI18n();
  const base = HELP[lang === "ru" ? "ru" : lang === "en" ? "en" : "uz"];
  const fix = (v: string) => {
    const s = v.replaceAll("{phone}", SUPPORT_PHONE);
    return lang === "uz-Cyrl" ? toCyrillic(s) : s;
  };
  const map = (d: HelpDoc): HelpDoc => ({
    ...d,
    nav: fix(d.nav),
    title: fix(d.title),
    lead: d.lead && fix(d.lead),
    blocks: d.blocks.map((b) => ({
      h: b.h && fix(b.h),
      p: b.p?.map(fix),
      list: b.list?.map(fix),
      steps: b.steps?.map(([a, c]) => [fix(a), fix(c)] as [string, string]),
      qa: b.qa?.map(([a, c]) => [fix(a), fix(c)] as [string, string]),
    })),
  });
  return Object.fromEntries(HELP_KEYS.map((k) => [k, map(base[k])])) as Record<HelpKey, HelpDoc>;
}

export default function HelpPage() {
  const { page = "" } = useParams();
  const { t } = useI18n();
  const docs = useDocs();
  const key = HELP_KEYS.includes(page as HelpKey) ? (page as HelpKey) : null;
  const doc = key ? docs[key] : null;
  useDocumentTitle(doc?.title);

  if (!doc) return <Navigate to="/help/faq" replace />;

  return (
    <div className={styles.page}>
      <Breadcrumbs items={[{ label: t("common.home"), to: "/" }, { label: doc.nav }]} />

      <div className={styles.layout}>
        <nav className={styles.nav}>
          {HELP_KEYS.map((k) => (
            <NavLink key={k} to={`/help/${k}`} className={({ isActive }) => (isActive ? styles.navOn : undefined)}>
              {docs[k].nav}
            </NavLink>
          ))}
          <a href={SUPPORT_TEL} className={styles.call}>
            <FiPhone aria-hidden="true" /> {SUPPORT_PHONE}
          </a>
        </nav>

        <article className={styles.article}>
          <h1>{doc.title}</h1>
          {doc.lead && (
            <p className={`${styles.lead} ${doc.draft ? styles.draft : ""}`}>
              {doc.draft && <FiAlertCircle aria-hidden="true" />}
              {doc.lead}
            </p>
          )}

          {doc.blocks.map((b, i) => (
            <section key={i} className={styles.block}>
              {b.h && <h2>{b.h}</h2>}
              {b.p?.map((x, j) => <p key={j}>{x}</p>)}
              {b.list && (
                <ul className={styles.list}>
                  {b.list.map((x, j) => (
                    <li key={j}>{x}</li>
                  ))}
                </ul>
              )}
              {b.steps && (
                <ol className={styles.steps}>
                  {b.steps.map(([title, text], j) => (
                    <li key={j}>
                      <span className={styles.stepNum}>{String(j + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {b.qa && (
                <div className={styles.qa}>
                  {b.qa.map(([q, a], j) => (
                    <details key={j} open={j === 0}>
                      <summary>
                        {q} <FiChevronDown aria-hidden="true" />
                      </summary>
                      <p>{a}</p>
                    </details>
                  ))}
                </div>
              )}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
