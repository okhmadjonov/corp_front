import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./FullPageLoader.module.scss";

export function FullPageLoader() {
  return (
    <div className={styles.wrap}>
      <Spinner size={26} label="Yuklanmoqda" />
    </div>
  );
}
