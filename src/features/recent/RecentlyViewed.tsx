import { Link } from "react-router-dom";
import { SmartImage } from "@/components/SmartImage/SmartImage";
import { Section } from "@/features/home/Section";
import { mediaUrl } from "@/utils/media";
import { recentlyViewed, useRecentlyViewed, type RecentItem } from "./recentStore";
import styles from "./RecentlyViewed.module.scss";

interface Props {
  /** joriy sahifadagi mahsulot ko'rsatilmaydi */
  exclude?: Pick<RecentItem, "kind" | "id">;
}

/** "Yaqinda ko'rilganlar" lentasi (faqat shu brauzerdagi tarix) */
export function RecentlyViewed({ exclude }: Props) {
  const items = useRecentlyViewed().filter((x) => !(exclude && x.kind === exclude.kind && x.id === exclude.id));

  if (items.length === 0) return null;

  return (
    <Section
      title="Yaqinda ko'rilganlar"
      action={
        <button type="button" className={styles.clear} onClick={() => recentlyViewed.clear()}>
          Tarixni tozalash
        </button>
      }
    >
      <ul className={styles.strip}>
        {items.map((x) => (
          <li key={`${x.kind}-${x.id}`}>
            <Link to={`/${x.kind}/${x.slug}`} className={styles.item}>
              <div className={styles.media}>
                <SmartImage src={x.image ? mediaUrl(x.image) : null} alt={x.name} contain />
              </div>
              <span className={styles.name}>{x.name}</span>
              {x.price && <span className={styles.price}>{x.price}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
