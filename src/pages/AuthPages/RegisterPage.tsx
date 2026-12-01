import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiAlertCircle, FiCheck, FiInfo } from "react-icons/fi";
import { Button } from "@/components/Button/Button";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { authReason, redirectTarget, type AuthState } from "./authRedirect";
import styles from "./AuthPage.module.scss";

const MIN_PASSWORD = 6;

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as AuthState | null;
  const from = redirectTarget(state);
  const reason = authReason(state);
  useDocumentTitle("Ro'yxatdan o'tish");

  const [fullName, setFullName] = useState("");
  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to={from} replace />;

  const longEnough = password.length >= MIN_PASSWORD;
  const matches = confirm.length > 0 && confirm === password;
  const mismatch = confirm.length > 0 && confirm !== password;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Parollar bir xil emas");
      return;
    }
    setSubmitting(true);
    try {
      await register(loginValue.trim(), password, fullName.trim());
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={onSubmit}>
        <div className={styles.head}>
          <h1 className={styles.title}>Ro'yxatdan o'tish</h1>
          <p className={styles.subtitle}>Sevimlilarni saqlash va mahsulot tafsilotlarini ko'rish uchun</p>
        </div>

        {reason && (
          <div className={styles.info} role="status">
            <FiInfo aria-hidden="true" />
            {reason}
          </div>
        )}

        <label className={styles.field}>
          <span>To'liq ismingiz</span>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            minLength={2}
            maxLength={150}
            autoComplete="name"
            autoFocus
            required
          />
        </label>

        <label className={styles.field}>
          <span>Login</span>
          <input
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            minLength={3}
            maxLength={100}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
          <small className={styles.hint}>Kamida 3 belgi. Kirishda shu login ishlatiladi.</small>
        </label>

        <label className={styles.field}>
          <span>Parol</span>
          <PasswordInput
            value={password}
            onChange={setPassword}
            minLength={MIN_PASSWORD}
            maxLength={72}
            autoComplete="new-password"
            required
          />
          <small className={`${styles.hint} ${longEnough ? styles.ok : ""}`}>
            {longEnough && <FiCheck aria-hidden="true" />} Kamida {MIN_PASSWORD} belgi
          </small>
        </label>

        <label className={styles.field}>
          <span>Parolni takrorlang</span>
          <PasswordInput
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            aria-invalid={mismatch || undefined}
            required
          />
          {(matches || mismatch) && (
            <small className={`${styles.hint} ${matches ? styles.ok : styles.bad}`}>
              {matches ? (
                <>
                  <FiCheck aria-hidden="true" /> Parollar mos
                </>
              ) : (
                "Parollar bir xil emas"
              )}
            </small>
          )}
        </label>

        {error && (
          <div className={styles.error} role="alert">
            <FiAlertCircle aria-hidden="true" />
            {error}
          </div>
        )}

        <Button type="submit" size="lg" block loading={submitting} disabled={mismatch}>
          {submitting ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
        </Button>

        <p className={styles.switch}>
          Akkauntingiz bormi?{" "}
          <Link to="/login" state={state}>
            Kirish
          </Link>
        </p>
      </form>
    </div>
  );
}
