import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { createPortal } from "react-dom";
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiX } from "react-icons/fi";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import type { GalleryImage } from "@/types/catalog";
import { mediaUrl } from "@/utils/media";
import styles from "./ImageGallery.module.scss";

interface Props {
  images: GalleryImage[];
  alt: string;
}

/** Barmoq bilan surish: 50px dan ko'p bo'lsa oldingi/keyingi */
function useSwipe(onPrev: () => void, onNext: () => void) {
  const start = useRef<number | null>(null);
  return {
    onTouchStart: (e: TouchEvent) => {
      start.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: TouchEvent) => {
      if (start.current === null) return;
      const dx = e.changedTouches[0].clientX - start.current;
      start.current = null;
      if (Math.abs(dx) < 50) return;
      if (dx > 0) onPrev();
      else onNext();
    },
  };
}

export function ImageGallery({ images, alt }: Props) {
  const sorted = useMemo(
    () =>
      [...images].sort(
        (a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order || a.id - b.id,
      ),
    [images],
  );
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);

  const count = sorted.length;
  const safeIndex = Math.min(index, Math.max(0, count - 1));
  const prev = () => setIndex((safeIndex - 1 + count) % count);
  const next = () => setIndex((safeIndex + 1) % count);
  const swipe = useSwipe(prev, next);

  // to'liq ekran: strelkalar, Esc, scroll bloklanadi
  useEffect(() => {
    if (!zoom) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowLeft") setIndex((i) => (Math.min(i, count - 1) - 1 + count) % count);
      if (e.key === "ArrowRight") setIndex((i) => (Math.min(i, count - 1) + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [zoom, count]);

  if (count === 0) {
    return (
      <div className={styles.gallery}>
        <div className={styles.main}>
          <SmartImage src={null} alt={alt} ratio="3 / 4" />
        </div>
      </div>
    );
  }

  const current = sorted[safeIndex];
  const many = count > 1;

  return (
    <div className={styles.gallery}>
      {many && (
        <div className={styles.thumbs} role="tablist" aria-label="Rasmlar">
          {sorted.map((img, i) => (
            <button
              key={img.id}
              type="button"
              role="tab"
              aria-selected={i === safeIndex}
              className={i === safeIndex ? `${styles.thumb} ${styles.active}` : styles.thumb}
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}-rasm`}
            >
              <SmartImage src={mediaUrl(img.thumb_url ?? img.url)} alt="" ratio="3 / 4" contain />
            </button>
          ))}
        </div>
      )}

      <div className={styles.main} {...swipe}>
        <button type="button" className={styles.zoomArea} onClick={() => setZoom(true)} aria-label="Kattalashtirib ko'rish">
          <SmartImage src={mediaUrl(current.url)} alt={alt} ratio="3 / 4" contain priority />
        </button>
        <span className={styles.zoomHint} aria-hidden="true">
          <FiMaximize2 />
        </span>

        {many && (
          <>
            <button type="button" className={`${styles.arrow} ${styles.left}`} onClick={prev} aria-label="Oldingi rasm">
              <FiChevronLeft aria-hidden="true" />
            </button>
            <button type="button" className={`${styles.arrow} ${styles.right}`} onClick={next} aria-label="Keyingi rasm">
              <FiChevronRight aria-hidden="true" />
            </button>
            <div className={styles.dots} aria-hidden="true">
              {sorted.map((img, i) => (
                <span key={img.id} className={i === safeIndex ? styles.dotOn : undefined} />
              ))}
            </div>
          </>
        )}
      </div>

      {zoom &&
        createPortal(
          <div className={styles.lightbox} role="dialog" aria-modal="true" aria-label={alt} {...swipe}>
            <button type="button" className={styles.lbClose} onClick={() => setZoom(false)} aria-label="Yopish">
              <FiX aria-hidden="true" />
            </button>
            {many && <span className={styles.lbCounter}>{safeIndex + 1} / {count}</span>}
            <img className={styles.lbImage} src={mediaUrl(current.url)} alt={alt} onClick={() => setZoom(false)} />
            {many && (
              <>
                <button type="button" className={`${styles.lbArrow} ${styles.left}`} onClick={prev} aria-label="Oldingi rasm">
                  <FiChevronLeft aria-hidden="true" />
                </button>
                <button type="button" className={`${styles.lbArrow} ${styles.right}`} onClick={next} aria-label="Keyingi rasm">
                  <FiChevronRight aria-hidden="true" />
                </button>
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
