import { useLocation, useNavigate } from "react-router-dom";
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

  return {
    toggleFavorite(p: Product) {
      const added = shop.toggleFavorite(p.id);
      if (added) toast.success(t("favorites.added"), { label: t("common.viewAll"), to: "/favorites" });
      else toast.info(t("favorites.removed"));
    },
    addToCart(p: Product) {
      shop.addToCart(p.id);
      toast.success(t("cart.added"), { label: t("header.cart"), to: "/cart" });
    },
    getFree(p: Product) {
      if (!shop.user) return toLogin();
      shop.getFree(p.id);
      toast.success(t("product.freeAdded"), { label: t("profile.purchases"), to: "/profile" });
    },
    download() {
      toast.info(t("profile.downloadStarted"));
    },
    toLogin,
  };
}
