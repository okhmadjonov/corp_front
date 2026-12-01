import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { FiAlertCircle, FiInfo } from "react-icons/fi";
import { Button } from "@/components/Button/Button";
import { FullPageLoader } from "@/components/FullPageLoader/FullPageLoader";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { authReason, redirectTarget, type AuthState } from "./authRedirect";
import styles from "./AuthPage.module.scss";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as AuthState | null;
  const from = redirectTarget(state);
  const reason = authReason(state);
  useDocumentTitle("Kirish");

  const [loginValue, setLoginValue] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <FullPageLoader />;
  if (user) return <Navigate to={from} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(loginValue.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(isAxiosError(err) && err.response?.status === 401 ? "Login yoki parol noto'g'ri" : getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={onSubmit} noValidate={false}>
        <div className={styles.head}>
          <h1 className={styles.title}>Kirish</h1>
          <p className={styles.subtitle}>Akkauntingizga kiring</p>
        </div>

        {reason && (
          <div className={styles.info} role="status">
            <FiInfo aria-hidden="true" />
            {reason}
          </div>
        )}

        <label className={styles.field}>
          <span>Login</span>
          <input
            value={loginValue}
            onChange={(e) => setLoginValue(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            required
          />
        </label>

        <label className={styles.field}>
          <span>Parol</span>
          <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" required />
        </label>

        {error && (
          <div className={styles.error} role="alert">
            <FiAlertCircle aria-hidden="true" />
            {error}
          </div>
        )}

        <Button type="submit" size="lg" block loading={submitting}>
          {submitting ? "Kirilmoqda..." : "Kirish"}
        </Button>

        <p className={styles.switch}>
          Akkauntingiz yo'qmi?{" "}
          <Link to="/register" state={state}>
            Ro'yxatdan o'tish
          </Link>
        </p>
      </form>
    </div>
  );
}
