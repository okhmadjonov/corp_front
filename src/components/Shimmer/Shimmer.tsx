import styles from "./Shimmer.module.scss";

interface Props {
  className?: string;
}

/** Rasm o'rnidagi "yuklanayotgan" blok (shimmer effekti). O'lchamini className beradi. */
export function Shimmer({ className }: Props) {
  return (
    <span
      className={className ? `${styles.shimmer} ${className}` : styles.shimmer}
      aria-hidden="true"
    />
  );
}
