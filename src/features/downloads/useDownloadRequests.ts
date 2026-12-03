import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { downloadsApi } from "@/api/downloads";
import { useAuth } from "@/features/auth/useAuth";
import type { DownloadRequest } from "@/types/downloads";

export const DOWNLOADS_KEY = ["downloads", "mine"];

/** Foydalanuvchining yuklab olish so'rovlari. Javob kutilayotgan bo'lsa — har 30 s yangilanadi. */
export function useDownloadRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: DOWNLOADS_KEY,
    queryFn: downloadsApi.mine,
    enabled: Boolean(user),
    staleTime: 15_000,
    refetchInterval: (query) =>
      query.state.data?.some((r) => r.status === "pending") ? 30_000 : false,
  });
}

/** Shu pattern bo'yicha so'rov (yo'q bo'lsa undefined) */
export function useDownloadRequest(patternId: number) {
  const query = useDownloadRequests();
  return { ...query, request: query.data?.find((r) => r.pattern.id === patternId) };
}

export function useRequestDownload() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: downloadsApi.request,
    onSuccess: (item) => {
      qc.setQueryData<DownloadRequest[]>(DOWNLOADS_KEY, (old) => [
        item,
        ...(old ?? []).filter((r) => r.id !== item.id),
      ]);
    },
  });
}

/** Faylni brauzerga "yuklab olish" sifatida saqlatadi */
export async function saveFile(requestId: number, fileId: number, name: string) {
  const blob = await downloadsApi.file(requestId, fileId);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
