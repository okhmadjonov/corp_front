import { useState } from "react";
import { Link } from "react-router-dom";
import { HomePhoto } from "./HomePhoto";
import { useHomeImages } from "./useHomeImages";
import { type GenderKey, useGenderLink } from "./useGenderLink";
import styles from "./Lookbook.module.scss";

const TABS: { key: GenderKey; label: string }[] = [
  { key: "women", label: "Ayollar" },
  { key: "men", label: "Erkaklar" },
  { key: "kids", label: "Bolalar" },
];

const PLACEHOLDERS = 6; // rasm hali yo'q bo'lsa — shuncha shimmer

/** Jins bo'yicha tablar va gorizontal lenta: bazadagi eng yangi kiyimlar (yo'q bo'lsa shimmer) */
export function Lookbook() {
  const [active, setActive] = useState<GenderKey>("women");
  const genderLink = useGenderLink();
  const images = useHomeImages();
  const tab = TABS.find((t) => t.key === active)!;
  const list = images[tab.key];

  return (
    <div>
      <div className={styles.tabs} role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={t.key === active}
            className={t.key === active ? `${styles.tab} ${styles.on}` : styles.tab}
            onClick={() => setActive(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className={styles.strip} role="tabpanel">
        {list.length
          ? list.map((image) => (
              <Link key={image.to} to={image.to} className={styles.item} aria-label={image.alt}>
                <HomePhoto
                  src={image.src}
                  alt={image.alt}
                  className={styles.img}
                  imgClassName={styles.photo}
                />
              </Link>
            ))
          : Array.from({ length: PLACEHOLDERS }, (_, i) => (
              <Link
                key={i}
                to={genderLink(tab.key)}
                className={styles.item}
                aria-label={`${tab.label} kiyimlari`}
              >
                <HomePhoto className={styles.img} />
              </Link>
            ))}
      </div>
    </div>
  );
}
