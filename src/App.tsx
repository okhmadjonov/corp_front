import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { router } from "@/app/router";
import { I18nProvider } from "@/i18n/I18nProvider";
import { ShopProvider } from "@/store/ShopProvider";

// React Query backend ulanganda ishlatiladi; hozircha ma'lumot mock/data.ts dan
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <ShopProvider>
          <RouterProvider router={router} />
        </ShopProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
