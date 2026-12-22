import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { FiAlertTriangle, FiCompass } from "react-icons/fi";
import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { useI18n } from "@/i18n/i18n";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "../Cart/CartPage.module.scss";

export default function NotFoundPage() {
  const { t } = useI18n();
  useDocumentTitle(t("notFound.title"));
  return (
    <div className={styles.page}>
      <EmptyState
        icon={<FiCompass />}
        title={`404 · ${t("notFound.title")}`}
        text={t("notFound.text")}
        action={<ButtonLink to="/">{t("common.home")}</ButtonLink>}
      />
    </div>
  );
}

/** Sahifadagi kutilmagan xato: sarlavha va menyu joyida qoladi */
export function ErrorPage() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : String(error);
  return (
    <div className={styles.page}>
      <EmptyState icon={<FiAlertTriangle />} title="Xatolik" text={message} action={<ButtonLink to="/">D&amp;S</ButtonLink>} />
    </div>
  );
}
