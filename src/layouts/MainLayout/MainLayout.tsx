import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { FiInfo } from "react-icons/fi";
import { isDemo, isForcedDemo } from "@/api/mode";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { ToastProvider } from "@/components/Toast/ToastProvider";
import { useI18n } from "@/i18n/i18n";
import { useReveal } from "@/utils/useReveal";
import { BottomNav } from "./BottomNav";
import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./MainLayout.module.scss";

const TEST_SITE = import.meta.env.VITE_TEST_SITE !== "false";

export default function MainLayout() {
  const { pathname, hash } = useLocation();
  const { t } = useI18n();
  // mobilda banner matni 1 qatorga qisqaradi, "Batafsil" bilan ochiladi (sarlavha har doim ko'rinadi)
  const [barOpen, setBarOpen] = useState(false);
  useReveal();

  // yangi sahifa tepadan ochiladi; /#how kabi havola o'sha bo'limga olib boradi
  // sahifa kodi alohida yuklanadi — bo'lim hali chizilmagan bo'lsa, biroz kutib qayta urinamiz
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    let tries = 0;
    let timer = 0;
    const go = () => {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "smooth" });
      else if (++tries < 20) timer = window.setTimeout(go, 100);
    };
    go();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return (
    <ToastProvider>
      <div className={styles.shell}>
        {/* Sinov sayti ogohlantirishi: har doim ko'rinadi (yopilmaydi). O'chirish: VITE_TEST_SITE=false */}
        {(TEST_SITE || isDemo()) && (
          <div className={`${styles.demoBar} ${barOpen ? styles.demoBarOpen : ""}`} role="note">
            <FiInfo aria-hidden="true" />
            <span className={styles.demoText}>
              {TEST_SITE && (
                <>
                  <b>{t("testSite.title")}</b> {t("testSite.text")}
                </>
              )}
              {isDemo() && <> {t(isForcedDemo() ? "demo.sample" : "demo.banner")}</>}
            </span>
            <button type="button" className={styles.demoMore} onClick={() => setBarOpen((v) => !v)} aria-expanded={barOpen}>
              {t(barOpen ? "testSite.less" : "testSite.more")}
            </button>
            {isDemo() && !isForcedDemo() && (
              <button type="button" onClick={() => window.location.reload()}>
                {t("demo.reconnect")}
              </button>
            )}
          </div>
        )}
        <Header />
        <main className={styles.main}>
          <Suspense fallback={<FullPageLoader />}>
            <Outlet />
          </Suspense>
        </main>
        <Footer />
        <BottomNav />
      </div>
    </ToastProvider>
  );
}
