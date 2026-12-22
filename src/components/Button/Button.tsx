import { Link } from "react-router-dom";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "@/components/Spinner/Spinner";
import styles from "./Button.module.scss";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  /** chapdagi ikonka (react-icons) */
  icon?: ReactNode;
  loading?: boolean;
  block?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading,
  block,
  className,
  disabled,
  children,
  ...rest
}: Props) {
  const cls = [styles.btn, styles[variant], styles[size], block && styles.block, className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Spinner size={16} /> : icon}
      {children}
    </button>
  );
}

interface LinkProps {
  to: string;
  variant?: Props["variant"];
  size?: Props["size"];
  icon?: ReactNode;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

/** Tugma ko'rinishidagi havola (<Link> ichida <button> bo'lmasligi uchun) */
export function ButtonLink({ to, variant = "primary", size = "md", icon, block, className, children }: LinkProps) {
  const cls = [styles.btn, styles[variant], styles[size], block && styles.block, className].filter(Boolean).join(" ");
  return (
    <Link to={to} className={cls}>
      {icon}
      {children}
    </Link>
  );
}
