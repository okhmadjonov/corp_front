import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import styles from "./ImageGallery.module.scss";

interface Props {
  images: string[];
  alt: string;
  /** oxirgi slayd: lekalo chizmasi (rasm o'rniga istalgan element) */
  extra?: { node: ReactNode; label: string };
}

/** Katta rasm + kichik rasmlar; rasm ustida sichqoncha — kattalashadi (zoom) */
export function ImageGallery({ images, alt, extra }: Props) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const isExtra = extra !== undefined && active === images.length;
  const current = images[active] ?? images[0];
  const count = images.length + (extra ? 1 : 0);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div className={styles.gallery}>
      {count > 1 && (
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
          {extra && (
            <button
              type="button"
              className={`${styles.thumb} ${styles.thumbExtra} ${isExtra ? styles.active : ""}`}
              onClick={() => setActive(images.length)}
              aria-label={extra.label}
              aria-current={isExtra || undefined}
            >
              <span className={styles.extraThumb}>{extra.node}</span>
              <span className={styles.extraLabel}>{extra.label}</span>
            </button>
          )}
        </div>
      )}
      <div
        className={`${styles.main} ${zoom && !isExtra ? styles.zooming : ""}`}
        onMouseMove={isExtra ? undefined : onMove}
        onMouseLeave={() => setZoom(null)}
        style={zoom ? ({ "--zx": `${zoom.x}%`, "--zy": `${zoom.y}%` } as CSSProperties) : undefined}
      >
        {isExtra ? (
          <div className={styles.extraMain}>{extra.node}</div>
        ) : (
          <SmartImage src={current} alt={alt} ratio="4 / 5" priority />
        )}
      </div>
    </div>
  );
}
