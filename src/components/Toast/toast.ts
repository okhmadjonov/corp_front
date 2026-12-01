import { createContext, useContext } from "react";

export interface ToastAction {
  label: string;
  to: string;
}

export interface ToastApi {
  success: (message: string, action?: ToastAction) => void;
  error: (message: string) => void;
  info: (message: string, action?: ToastAction) => void;
}

export const ToastContext = createContext<ToastApi | null>(null);

/** Qisqa bildirishnoma: toast.success("Sevimlilarga qo'shildi", { label: "Ko'rish", to: "/favorites" }) */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast ToastProvider ichida ishlatilishi kerak");
  return ctx;
}
