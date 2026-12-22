import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { FiInfo } from "react-icons/fi";
import { isDemo } from "@/api/mode";
import { ToastProvider } from "@/components/Toast/ToastProvider";
import { useI18n } from "@/i18n/i18n";
import { BottomNav } from "./BottomNav";
import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./MainLayout.module.scss";

export default function MainLayout() {
  const { pathname, hash } = useLocation();
  const { t } = useI18n();

  // yangi sahifa tepadan ochiladi; /#how kabi havola o'sha bo'limga olib boradi
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <ToastProvider>
      <div className={styles.shell}>
        {isDemo() && (
          <div className={styles.demoBar} role="status">
            <FiInfo aria-hidden="true" />
            <span>{t("demo.banner")}</span>
            <button type="button" onClick={() => window.location.reload()}>
              {t("demo.reconnect")}
            </button>
          </div>
        )}
        <Header />
        <main className={styles.main}>
          <Outlet />
        </main>
        <Footer />
        <BottomNav />
      </div>
    </ToastProvider>
  );
}
