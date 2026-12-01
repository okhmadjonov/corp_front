import styles from "./DemoBanner.module.scss";

const TEXT = "TEST SAYT · HAQIQIY DO'KON EMAS";

/**
 * Sayt sinov uchun ekanini bildiruvchi katta xira yozuv: ekran o'rtasidan
 * o'ngdan chapga doimiy o'tib turadi. Bosishlarga xalaqit bermaydi (pointer-events: none).
 * Olib tashlash uchun: App.tsx dan <DemoBanner /> ni o'chiring.
 */
export function DemoBanner() {
  return (
    <div className={styles.overlay} aria-hidden="true">
      <span className={styles.text}>{TEXT}</span>
    </div>
  );
}
