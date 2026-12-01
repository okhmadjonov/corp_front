import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { favoritesApi, type FavoriteIds, type FavoriteKind } from "@/api/favorites";
import { useToast } from "@/components/Toast/toast";
import { useAuth } from "@/features/auth/useAuth";
import { getErrorMessage } from "@/utils/errors";

const IDS_KEY = ["favorites", "ids"];

const field = (kind: FavoriteKind) => (kind === "clothes" ? "clothes_ids" : "pattern_ids");

export function useFavorites() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const { data: ids } = useQuery({
    queryKey: IDS_KEY,
    queryFn: favoritesApi.ids,
    enabled: Boolean(user),
    staleTime: 5 * 60 * 1000,
  });

  const mutation = useMutation({
    mutationFn: ({ kind, id, add }: { kind: FavoriteKind; id: number; add: boolean }) =>
      add ? favoritesApi.add(kind, id) : favoritesApi.remove(kind, id),

    // darrov yangilaymiz, server javobini kutmaymiz
    onMutate: async ({ kind, id, add }) => {
      await qc.cancelQueries({ queryKey: IDS_KEY });
      const previous = qc.getQueryData<FavoriteIds>(IDS_KEY);
      if (previous) {
        const rest = previous[field(kind)].filter((x) => x !== id);
        qc.setQueryData<FavoriteIds>(IDS_KEY, {
          ...previous,
          [field(kind)]: add ? [...rest, id] : rest,
        });
      }
      return { previous };
    },
    onSuccess: (_data, { add }) => {
      if (add) toast.success("Sevimlilarga qo'shildi", { label: "Ko'rish", to: "/favorites" });
      else toast.info("Sevimlilardan olib tashlandi");
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(IDS_KEY, ctx.previous);
      toast.error(getErrorMessage(err));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["favorites"] }),
  });

  const has = (kind: FavoriteKind, id: number) => ids?.[field(kind)].includes(id) ?? false;

  const toggle = (kind: FavoriteKind, id: number) => {
    if (!user) {
      navigate("/login", { state: { from: location, reason: "favorites" } });
      return;
    }
    mutation.mutate({ kind, id, add: !has(kind, id) });
  };

  const count = (ids?.clothes_ids.length ?? 0) + (ids?.pattern_ids.length ?? 0);

  return { ids, has, toggle, count };
}
