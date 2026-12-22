import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { ToastProvider } from "@/components/Toast/ToastProvider";
import { BottomNav } from "./BottomNav";
import { Footer } from "./Footer";
import { Header } from "./Header";
import styles from "./MainLayout.module.scss";

export default function MainLayout() {
  const { pathname, hash } = useLocation();

  // yangi sahifa tepadan ochiladi; /#how kabi havola o'sha bo'limga olib boradi
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <ToastProvider>
      <div className={styles.shell}>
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
