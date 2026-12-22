import { useState } from "react";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import styles from "./ImageGallery.module.scss";

/** Katta rasm + kichik rasmlar (1–2 ta ochiq rasm) */
export function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className={styles.gallery}>
      {images.length > 1 && (
        <div className={styles.thumbs}>
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              className={`${styles.thumb} ${i === active ? styles.active : ""}`}
              onClick={() => setActive(i)}
              aria-label={`${alt} ${i + 1}`}
              aria-current={i === active || undefined}
            >
              <SmartImage src={src.replace("w=800", "w=200")} alt="" ratio="3 / 4" />
            </button>
          ))}
        </div>
      )}
      <div className={styles.main}>
        <SmartImage src={current} alt={alt} ratio="4 / 5" priority />
      </div>
    </div>
  );
}
