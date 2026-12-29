import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { FiCheck, FiInfo } from "react-icons/fi";
import { ApiError } from "@/api/errors";
import { isDemo } from "@/api/mode";
import { Button } from "@/components/Button/Button";
import { LogoMark } from "@/components/Logo/Logo";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { PasswordInput } from "@/components/PasswordInput/PasswordInput";
import { useToast } from "@/components/Toast/toast";
import { useI18n } from "@/i18n/i18n";
import { useShop } from "@/store/shop";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import { PhoneInput } from "./PhoneInput";
import styles from "./Auth.module.scss";

const PASSWORD_RULE = /^(?=.*\d).{8,}$/; // backend: >= 8 belgi + raqam

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { t } = useI18n();
  const shop = useShop();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next")?.startsWith("/") ? params.get("next")! : "/profile";
  const isRegister = mode === "register";
  useDocumentTitle(t(isRegister ? "auth.register.title" : "auth.login.title"));

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  if (shop.user) return <Navigate to={next} replace />;

  const errors = {
    phone: phone.length !== 9 ? t("auth.errPhone") : null,
    password: isRegister && !PASSWORD_RULE.test(password) ? t("auth.errPassword") : !password ? t("auth.errPassword") : null,
    fullName: isRegister && fullName.trim().length < 2 ? t("auth.errName") : null,
  };
  const show = (k: keyof typeof errors) => (submitted ? errors[k] : null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError(null);
    if (Object.values(errors).some(Boolean)) return;
    setLoading(true);
    try {
      // demo'da istalgan raqam/parol o'tadi, live'da backend tekshiradi
      const user = isRegister ? await shop.signUp(phone, password, fullName.trim()) : await shop.signIn(phone, password);
      toast.success(t("auth.welcome", { name: user.fullName.split(" ")[0] }));
      navigate(next, { replace: true });
    } catch (err) {
      setServerError(err instanceof ApiError && err.status !== 0 ? err.message : t("common.networkError"));
      setLoading(false);
    }
  };

  const q = params.toString() ? `?${params}` : "";

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.formSide}>
          <LogoMark size={52} />
          <h1>{t(isRegister ? "auth.register.title" : "auth.login.title")}</h1>
          <p className={styles.subtitle}>{t(isRegister ? "auth.register.subtitle" : "auth.login.subtitle")}</p>

          <form onSubmit={onSubmit} noValidate className={styles.form}>
            {isRegister && (
              <div className={styles.field}>
                <label htmlFor="fullName">{t("auth.fullName")}</label>
                <input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  aria-invalid={!!show("fullName") || undefined}
                />
                {show("fullName") && <span className={styles.error}>{show("fullName")}</span>}
              </div>
            )}
            <div className={styles.field}>
              <label htmlFor="phone">{t("auth.phone")}</label>
              <PhoneInput id="phone" value={phone} onChange={setPhone} invalid={!!show("phone")} />
              {show("phone") && <span className={styles.error}>{show("phone")}</span>}
            </div>
            <div className={styles.field}>
              <label htmlFor="password">{t("auth.password")}</label>
              <PasswordInput
                id="password"
                value={password}
                onChange={setPassword}
                autoComplete={isRegister ? "new-password" : "current-password"}
                aria-invalid={!!show("password") || undefined}
              />
              {show("password") ? (
                <span className={styles.error}>{show("password")}</span>
              ) : (
                isRegister && <span className={styles.hint}>{t("auth.passwordHint")}</span>
              )}
            </div>

            {serverError && (
              <p className={styles.error} role="alert">
                {serverError}
              </p>
            )}
            <Button type="submit" size="lg" block loading={loading}>
              {t(isRegister ? "auth.submitRegister" : "auth.submitLogin")}
            </Button>
          </form>

          <p className={styles.switch}>
            {t(isRegister ? "auth.hasAccount" : "auth.noAccount")}{" "}
            <Link to={`${isRegister ? "/login" : "/register"}${q}`}>
              {t(isRegister ? "auth.toLogin" : "auth.toRegister")}
            </Link>
          </p>

          {isDemo() && (
            <p className={styles.demo}>
              <FiInfo aria-hidden="true" /> {t("auth.demoNote")}
            </p>
          )}
        </div>
        <div className={`${styles.imageSide} drawn`}>
          <div className={styles.panelSketch} aria-hidden="true">
            <PatternSketch type={isRegister ? "dress" : "coat"} variant="lines" />
          </div>
          <div className={styles.imageText}>
            <p className={styles.panelBrand}>D&amp;S · {t("brand.tagline")}</p>
            <b>{t("auth.panelTitle")}</b>
            <ul>
              {([1, 2, 3] as const).map((n) => (
                <li key={n}>
                  <FiCheck aria-hidden="true" /> {t(`auth.benefit${n}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
