import { Link } from "react-router-dom";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { DownloadButton } from "@/features/downloads/DownloadButton";
import type { ClothesPatternItem } from "@/types/catalog";
import { formatPatternPrice } from "@/utils/format";
import { mediaUrl } from "@/utils/media";
import styles from "./PatternPanel.module.scss";

/** Kiyim sahifasida: shu kiyimning patterni (rasmi, narxi) va yuklab olish tugmasi */
export function PatternPanel({ patterns }: { patterns: ClothesPatternItem[] }) {
  if (patterns.length === 0) return null;

  return (
    <section className={styles.panel} aria-label="Shu kiyimning patterni">
      <h2 className={styles.heading}>
        {patterns.length > 1 ? `Shu kiyimning patternlari (${patterns.length})` : "Shu kiyimning patterni"}
      </h2>
      <ul className={styles.list}>
        {patterns.map((p) => (
          <li key={p.id} className={styles.item}>
            <Link to={`/patterns/${p.slug}`} className={styles.thumb} aria-label={p.name}>
              <SmartImage src={mediaUrl(p.preview_thumb ?? p.preview_image)} alt={p.name} contain />
            </Link>
            <div className={styles.body}>
              <Link to={`/patterns/${p.slug}`} className={styles.name}>
                {p.name}
              </Link>
              <span className={styles.price}>{formatPatternPrice(p.price)}</span>
              {p.has_download ? (
                <DownloadButton patternId={p.id} slug={p.slug} size="md" />
              ) : (
                <span className={styles.muted}>Yuklab olinadigan fayl hali qo'shilmagan</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
