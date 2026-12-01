import { useState } from "react";
import { Shimmer } from "@/components/Shimmer/Shimmer";
import styles from "./HomePhoto.module.scss";

interface Props {
  src?: string;
  alt?: string;
  /** joy o'lchami (masalan aspect-ratio yoki absolute) */
  className?: string;
  /** rasmning o'zi uchun qo'shimcha (padding, hover) */
  imgClassName?: string;
  priority?: boolean;
}

/** Rasm bo'lsa — rasm (yuklanguncha ostida shimmer), bo'lmasa — faqat shimmer */
function Inner({ src, alt = "", className, imgClassName, priority }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const show = Boolean(src) && !failed;

  return (
    <span className={className ? `${styles.box} ${className}` : styles.box}>
      {!(show && loaded) && <Shimmer className={styles.fill} />}
      {show && (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={[styles.img, loaded && styles.loaded, imgClassName].filter(Boolean).join(" ")}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

// src o'zgarganda (tab almashganda) holat nolga qaytishi uchun key
export function HomePhoto(props: Props) {
  return <Inner key={props.src ?? "none"} {...props} />;
}
