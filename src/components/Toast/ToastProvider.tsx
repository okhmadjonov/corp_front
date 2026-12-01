import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { FiAlertCircle, FiCheck, FiInfo, FiX } from "react-icons/fi";
import { ToastContext, type ToastAction, type ToastApi } from "./toast";
import styles from "./Toast.module.scss";

type Tone = "success" | "danger" | "info";

interface Item {
  id: number;
  tone: Tone;
  message: string;
  action?: ToastAction;
}

const DURATION = 3500;
const ICONS = { success: FiCheck, danger: FiAlertCircle, info: FiInfo };

/** Router ichida turadi (bildirishnomadagi havola Link bo'lishi uchun) */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (tone: Tone, message: string, action?: ToastAction) => {
      const id = nextId.current++;
      setItems((list) => [...list.slice(-2), { id, tone, message, action }]);
      window.setTimeout(() => dismiss(id), tone === "danger" ? DURATION * 1.6 : DURATION);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (m, a) => push("success", m, a),
      error: (m) => push("danger", m),
      info: (m, a) => push("info", m, a),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className={styles.stack} aria-live="polite">
          {items.map((t) => {
            const Icon = ICONS[t.tone];
            return (
              <div key={t.id} className={`${styles.toast} ${styles[t.tone]}`} role="status">
                <Icon className={styles.icon} aria-hidden="true" />
                <span className={styles.message}>{t.message}</span>
                {t.action && (
                  <Link to={t.action.to} className={styles.action} onClick={() => dismiss(t.id)}>
                    {t.action.label}
                  </Link>
                )}
                <button type="button" className={styles.close} onClick={() => dismiss(t.id)} aria-label="Yopish">
                  <FiX aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}
