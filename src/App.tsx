import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";
import { I18nProvider } from "@/i18n/I18nProvider";
import { ShopProvider } from "@/store/ShopProvider";
import type { ShopState } from "@/store/shop";

// katalog boot'da yuklanadi (api/catalog.ts); React Query — mahsulot sahifasi tafsilotlari uchun
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

export default function App({ session }: { session: ShopState | null }) {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ShopProvider initial={session}>
          <RouterProvider router={router} />
        </ShopProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
