import { useState, type InputHTMLAttributes } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import styles from "./PasswordInput.module.scss";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
}

/** Parol: ko'rsatish/yashirish tugmasi va Caps Lock ogohlantirishi */
export function PasswordInput({ value, onChange, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);

  return (
    <>
      <span className={styles.field}>
        <input
          {...rest}
          type={visible ? "text" : "password"}
          value={value}
          className={styles.input}
          onChange={(e) => onChange(e.target.value)}
          onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
          onBlur={() => setCaps(false)}
        />
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Parolni yashirish" : "Parolni ko'rsatish"}
        >
          {visible ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
        </button>
      </span>
      {caps && <span className={styles.caps}>Caps Lock yoqilgan</span>}
    </>
  );
}
