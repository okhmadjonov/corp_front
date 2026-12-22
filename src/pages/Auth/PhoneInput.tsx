import { formatPhone } from "@/utils/format";
import styles from "./Auth.module.scss";

interface Props {
  id: string;
  value: string; // faqat 9 ta raqam
  onChange: (digits: string) => void;
  invalid?: boolean;
}

export function PhoneInput({ id, value, onChange, invalid }: Props) {
  return (
    <span className={`${styles.phone} ${invalid ? styles.invalid : ""}`}>
      <span className={styles.prefix}>+998</span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="90 123 45 67"
        value={formatPhone(value)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 9))}
        aria-invalid={invalid || undefined}
      />
    </span>
  );
}
