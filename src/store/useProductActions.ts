import { useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "@/api/errors";
import { useToast } from "@/components/Toast/toast";
import { useI18n } from "@/i18n/i18n";
import type { Product } from "@/mock/data";
import { useShop } from "./shop";

/** Kartochka va mahsulot sahifasidagi umumiy amallar (bildirishnoma bilan) */
export function useProductActions() {
  const shop = useShop();
  const toast = useToast();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  const toLogin = () => {
    toast.info(t("auth.loginRequired"));
    navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
  };

  /** Backend xatosi: sessiya tugagan bo'lsa — kirishga, aks holda xabar */
  const fail = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) return toLogin();
    toast.error(e instanceof ApiError && e.status !== 0 ? e.message : t("common.networkError"));
  };

  return {
    async toggleFavorite(p: Product) {
      try {
        const added = await shop.toggleFavorite(p.id);
        if (added) toast.success(t("favorites.added"), { label: t("common.viewAll"), to: "/favorites" });
        else toast.info(t("favorites.removed"));
      } catch (e) {
        fail(e);
      }
    },
    async addToCart(p: Product) {
      try {
        await shop.addToCart(p.id);
        toast.success(t("cart.added"), { label: t("header.cart"), to: "/cart" });
      } catch (e) {
        fail(e);
      }
    },
    async getFree(p: Product) {
      if (!shop.user) return toLogin();
      try {
        await shop.getFree(p.id);
        toast.success(t("product.freeAdded"), { label: t("profile.purchases"), to: "/profile" });
      } catch (e) {
        fail(e);
      }
    },
    async download(p: Pick<Product, "id">, fileId?: string) {
      if (!shop.user) return toLogin();
      try {
        const started = await shop.download(p.id, fileId);
        if (started) toast.success(t("profile.downloadOk"));
        else toast.info(t(shop.markPaid ? "profile.downloadStarted" : "profile.noFiles"));
      } catch (e) {
        fail(e);
      }
    },
    fail,
    toLogin,
  };
}
