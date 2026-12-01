import { FiShare2 } from "react-icons/fi";
import { useToast } from "@/components/Toast/toast";
import styles from "./ShareButton.module.scss";

/** Telefonda tizimning "Ulashish" oynasi, kompyuterda — havolani nusxalash */
export function ShareButton({ title }: { title: string }) {
  const toast = useToast();

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // foydalanuvchi bekor qildi
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Havola nusxalandi");
    } catch {
      toast.error("Havolani nusxalab bo'lmadi");
    }
  };

  return (
    <button type="button" className={styles.btn} onClick={share} aria-label="Ulashish" title="Ulashish">
      <FiShare2 aria-hidden="true" />
    </button>
  );
}
