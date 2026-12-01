import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";
import { FiAlertCircle, FiSearch } from "react-icons/fi";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./NotFoundPage.module.scss";

/** 404 — mavjud bo'lmagan manzil */
export default function NotFoundPage() {
  useDocumentTitle("Sahifa topilmadi");
  return (
    <div className={styles.page}>
      <span className={styles.code}>404</span>
      <StateMessage
        icon={FiSearch}
        title="Sahifa topilmadi"
        text="Bunday manzil mavjud emas yoki o'chirilgan bo'lishi mumkin."
        action={
          <>
            <Link to="/" className={styles.primary}>
              Bosh sahifa
            </Link>
            <Link to="/clothes" className={styles.secondary}>
              Kiyimlar
            </Link>
          </>
        }
      />
    </div>
  );
}

/** Kutilmagan xato (komponent yiqilsa) — butun sayt oq bo'lib qolmasin */
export function ErrorPage() {
  const error = useRouteError();
  useDocumentTitle("Xatolik");
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />;

  return (
    <div className={styles.page}>
      <StateMessage
        icon={FiAlertCircle}
        title="Nimadir noto'g'ri ketdi"
        text="Sahifani ko'rsatishda kutilmagan xato yuz berdi. Sahifani yangilab ko'ring."
        action={
          <>
            <button type="button" className={styles.primary} onClick={() => window.location.reload()}>
              Yangilash
            </button>
            <a href="/" className={styles.secondary}>
              Bosh sahifa
            </a>
          </>
        }
      />
    </div>
  );
}
