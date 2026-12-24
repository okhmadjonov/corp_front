import { useState, type FormEvent } from "react";
import { ApiError } from "@/api/errors";
import { Button } from "@/components/Button/Button";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { useToast } from "@/components/Toast/toast";
import { useI18n } from "@/i18n/i18n";
import { useShop } from "@/store/shop";
import styles from "./ProfilePage.module.scss";

const PASSWORD_RULE = /^(?=.*\d).{8,}$/; // backend: >= 8 belgi + raqam

/** Profil → sozlamalar: parolni almashtirish */
export function ChangePasswordForm() {
  const { t } = useI18n();
  const shop = useShop();
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!current) return setError(t("auth.errPassword"));
    if (!PASSWORD_RULE.test(next)) return setError(t("auth.errPassword"));
    if (next === current) return setError(t("profile.passwordSame"));
    if (next !== repeat) return setError(t("profile.passwordMismatch"));
    setError(null);
    setSaving(true);
    try {
      await shop.changePassword(current, next);
      setCurrent("");
      setNext("");
      setRepeat("");
      toast.success(t("profile.passwordChanged"));
    } catch (err) {
      setError(err instanceof ApiError && err.status !== 0 ? err.message : t("common.networkError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className={styles.settings} onSubmit={submit} noValidate>
      <h2 className={styles.subtitle}>{t("profile.changePassword")}</h2>
      <p className={styles.note}>{t("profile.passwordNote")}</p>
      <label>
        {t("profile.currentPassword")}
        <PasswordInput id="currentPassword" value={current} onChange={setCurrent} autoComplete="current-password" />
      </label>
      <label>
        {t("profile.newPassword")}
        <PasswordInput id="newPassword" value={next} onChange={setNext} autoComplete="new-password" />
        <small className={styles.note}>{t("auth.passwordHint")}</small>
      </label>
      <label>
        {t("profile.repeatPassword")}
        <PasswordInput id="repeatPassword" value={repeat} onChange={setRepeat} autoComplete="new-password" />
      </label>
      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}
      <Button type="submit" variant="secondary" loading={saving}>
        {t("profile.changePassword")}
      </Button>
    </form>
  );
}
