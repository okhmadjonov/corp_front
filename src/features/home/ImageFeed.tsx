import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FiAlertCircle, FiImage } from "react-icons/fi";
import { catalogApi, type CatalogParams } from "@/api/catalog";
import { Button } from "@/components/Button/Button";
import { Shimmer } from "@/components/Shimmer/Shimmer";
import { Spinner } from "@/components/Spinner/Spinner";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { getErrorMessage } from "@/utils/errors";
import { mediaUrl } from "@/utils/media";
import { HomePhoto } from "./HomePhoto";
import styles from "./ImageFeed.module.scss";

const PAGE = 24;

interface Props {
  kind: "clothes" | "patterns";
  genderId?: number;
  seasonId?: number;
}

interface FeedItem {
  id: number;
  name: string;
  to: string;
  src?: string;
}

/** Cheksiz rasm lentasi: pastga tushgan sari keyingi rasmlar o'zi yuklanadi */
export function ImageFeed({ kind, genderId, seasonId }: Props) {
  const query = useInfiniteQuery({
    queryKey: ["catalog", kind, "feed", genderId ?? null, seasonId ?? null],
    initialPageParam: 0,
    queryFn: async ({ pageParam }): Promise<{ items: FeedItem[]; next?: number }> => {
      const params: CatalogParams = {
        gender_id: genderId,
        season_id: seasonId,
        sort: "new",
        with_image: true,
        limit: PAGE,
        offset: pageParam,
      };
      const page =
        kind === "clothes"
          ? await catalogApi.listClothes(params).then((p) => ({
              ...p,
              items: p.items.map((c) => ({
                id: c.id,
                name: c.name,
                to: `/clothes/${c.slug}`,
                src: mediaUrl(c.main_thumb ?? c.main_image),
              })),
            }))
          : await catalogApi.listPatterns(params).then((p) => ({
              ...p,
              items: p.items.map((x) => ({
                id: x.id,
                name: x.name,
                to: `/patterns/${x.slug}`,
                src: mediaUrl(x.preview_thumb ?? x.preview_image),
              })),
            }));
      const loaded = page.offset + page.items.length;
      return { items: page.items, next: loaded < page.total ? loaded : undefined };
    },
    getNextPageParam: (last) => last.next,
    staleTime: 60_000,
  });

  const { fetchNextPage, hasNextPage, isFetchingNextPage } = query;
  const sentinel = useRef<HTMLDivElement>(null);

  // pastdagi "chegara" ko'rinishiga yaqinlashganda keyingi sahifa
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) fetchNextPage();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (query.isLoading) {
    return (
      <div className={styles.grid} aria-busy="true">
        {Array.from({ length: 8 }, (_, i) => (
          <Shimmer key={i} className={styles.cell} />
        ))}
      </div>
    );
  }

  if (query.isError && !query.data) {
    return (
      <StateMessage
        icon={FiAlertCircle}
        title="Rasmlarni yuklab bo'lmadi"
        text={getErrorMessage(query.error)}
        action={
          <Button variant="secondary" onClick={() => query.refetch()}>
            Qayta urinish
          </Button>
        }
      />
    );
  }

  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  if (items.length === 0) {
    return <StateMessage icon={FiImage} title="Hozircha rasmlar yo'q" text="Bu bo'limga hali mahsulot qo'shilmagan." />;
  }

  return (
    <>
      <ul className={styles.grid}>
        {items.map((item, i) => (
          <li key={`${kind}-${item.id}`}>
            <Link to={item.to} className={styles.item} title={item.name}>
              <HomePhoto src={item.src} alt={item.name} className={styles.cell} imgClassName={styles.photo} priority={i < 4} />
            </Link>
          </li>
        ))}
      </ul>

      <div ref={sentinel} className={styles.more}>
        {isFetchingNextPage && <Spinner size={24} />}
        {query.isError && query.data && (
          <Button variant="secondary" onClick={() => fetchNextPage()}>
            Yana yuklash
          </Button>
        )}
      </div>
    </>
  );
}
