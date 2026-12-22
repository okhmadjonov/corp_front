/**
 * Backend bilan aloqa (live rejim).
 * Access token faqat xotirada; refresh token httpOnly cookie'da (X-App: site).
 * 401 kelsa bir marta /auth/refresh qilib, so'rov takrorlanadi.
 */
import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { LANGS, type Lang } from "@/i18n/types";
import { ApiError } from "./errors";
import { API_URL } from "./mode";

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

/** Saytning joriy tili (I18nProvider localStorage'ga yozadi) */
export function currentLang(): Lang {
  const saved = localStorage.getItem("ds_lang");
  return LANGS.includes(saved as Lang) ? (saved as Lang) : "uz";
}

export const http = axios.create({
  baseURL: `${API_URL}/api/v1`,
  withCredentials: true,
  headers: { "X-App": "site" },
});

http.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  if (!config.headers["Accept-Language"]) config.headers["Accept-Language"] = currentLang();
  return config;
});

let refreshing: Promise<string | null> | null = null;

/** Parallel 401'larda bitta refresh */
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= axios
    .post<{ accessToken: string }>(`${API_URL}/api/v1/auth/refresh`, null, {
      withCredentials: true,
      headers: { "X-App": "site" },
    })
    .then((r) => {
      setAccessToken(r.data.accessToken);
      return r.data.accessToken;
    })
    .catch(() => {
      setAccessToken(null);
      return null;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Sessiya tugadi (refresh ham o'tmadi) — ShopProvider tinglaydi */
export const SESSION_EXPIRED = "ds-site:session-expired";

http.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const cfg = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    const url = cfg?.url ?? "";
    if (error.response?.status === 401 && cfg && !cfg._retry && !url.startsWith("/auth/login") && !url.startsWith("/auth/register")) {
      cfg._retry = true;
      if (await refreshAccessToken()) return http(cfg);
      window.dispatchEvent(new Event(SESSION_EXPIRED));
    }
    throw await toApiError(error);
  },
);

export async function toApiError(error: unknown): Promise<ApiError> {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    if (!error.response) return new ApiError(0, "Serverga ulanib bo'lmadi");
    let data = error.response.data as { error?: string; errors?: Record<string, string[]> } | Blob | undefined;
    // yuklab olishda (responseType: blob) xato ham Blob bo'lib keladi
    if (data instanceof Blob) {
      try {
        data = JSON.parse(await data.text()) as { error?: string };
      } catch {
        data = undefined;
      }
    }
    const first = data?.errors ? Object.values(data.errors).flat()[0] : undefined;
    return new ApiError(error.response.status, first ?? data?.error ?? `Xato (${error.response.status})`, data?.errors);
  }
  return new ApiError(0, "Xatolik yuz berdi");
}

/** Hamma sahifalarni yig'ib olish */
export async function fetchAll<T>(url: string, params: Record<string, unknown> = {}, lang?: Lang): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= 50; page++) {
    const { data } = await http.get<{ items: T[]; total: number }>(url, {
      params: { ...params, page, size: 100 },
      headers: lang ? { "Accept-Language": lang } : undefined,
    });
    out.push(...data.items);
    if (out.length >= data.total || data.items.length === 0) break;
  }
  return out;
}
