import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { DemoBanner } from "@/components/DemoBanner/DemoBanner";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { router } from "@/app/router";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <DemoBanner />
      </AuthProvider>
    </QueryClientProvider>
  );
}
