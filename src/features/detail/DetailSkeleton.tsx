import styles from "./DetailSkeleton.module.scss";

/** Batafsil sahifa yuklanayotganda — tuzilmasi bir xil "skelet" */
export function DetailSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Yuklanmoqda">
      <div className={`${styles.block} ${styles.crumbs}`} />
      <div className={styles.layout}>
        <div className={`${styles.block} ${styles.image}`} />
        <div className={styles.info}>
          <div className={`${styles.block} ${styles.short}`} />
          <div className={`${styles.block} ${styles.title}`} />
          <div className={`${styles.block} ${styles.short}`} />
          <div className={`${styles.block} ${styles.price}`} />
          <div className={`${styles.block} ${styles.row}`} />
          <div className={`${styles.block} ${styles.row}`} />
          <div className={`${styles.block} ${styles.button}`} />
        </div>
      </div>
    </div>
  );
}
