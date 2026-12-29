import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import type { DictKey } from "@/i18n/dict";
import { useI18n } from "@/i18n/i18n";
import { collectionProducts, COLLECTIONS, type Collection } from "@/utils/collections";
import styles from "./CollectionCards.module.scss";

/** Har to'plamga mos chizma — rasm ustida nozik chiziqlar */
const SKETCH: Record<Collection["slug"], string> = {
  beginners: "tshirt",
  "summer-light": "dress",
  "winter-wardrobe": "coat",
  school: "shirt",
};

/** To'plam kartochkalari; bo'sh to'plamlar (live'da hali lekalo yo'q) ko'rsatilmaydi */
export function CollectionCards({ exclude }: { exclude?: string }) {
  const { t } = useI18n();
  // har kartochkaga boshqa rasm: oldingilarda ishlatilgan lekalo qayta olinmaydi
  const used = new Set<string>();
  const list = COLLECTIONS.filter((c) => c.slug !== exclude)
    .map((c) => {
      const items = collectionProducts(c);
      const cover = items.find((p) => !used.has(p.id) && p.images[0]) ?? items[0];
      if (cover) used.add(cover.id);
      return { c, items, image: cover?.images[0] };
    })
    .filter((x) => x.items.length > 0);
  if (list.length === 0) return null;

  return (
    <div className={styles.grid}>
      {list.map(({ c, items, image }) => (
        <Link key={c.slug} to={`/collections/${c.slug}`} className={`${styles.card} drawn`}>
          {image && <img src={image.replace("w=800", "w=600")} alt="" loading="lazy" />}
          <span className={styles.sketch} aria-hidden="true">
            <PatternSketch type={SKETCH[c.slug]} variant="lines" />
          </span>
          <span className={styles.text}>
            <small>{t("coll.count", { n: items.length })}</small>
            <b>{t(`coll.${c.slug}.title` as DictKey)}</b>
            <span>{t(`coll.${c.slug}.text` as DictKey)}</span>
          </span>
          <span className={styles.arrow}>
            <FiArrowRight aria-hidden="true" />
          </span>
        </Link>
      ))}
    </div>
  );
}
