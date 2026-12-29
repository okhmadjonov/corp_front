import { useEffect } from "react";

/**
 * [data-reveal] elementlari ekranga kirganda ohista paydo bo'ladi (global.scss: .reveal-on).
 * MainLayout'da bir marta chaqiriladi; yangi sahifalardagi elementlarni MutationObserver topadi.
 * IntersectionObserver bo'lmasa yoki "kamroq harakat" yoqilgan bo'lsa — hech narsa yashirilmaydi.
 */
export function useReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );
    // shu effektga tegishli ro'yxat: effekt qayta ishga tushsa (StrictMode, remount) hammasi qaytadan kuzatiladi
    const seen = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });

    scan();
    root.classList.add("reveal-on");
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      root.classList.remove("reveal-on");
    };
  }, []);
}
