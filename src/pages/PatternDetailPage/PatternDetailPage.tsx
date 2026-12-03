import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { FiAlertCircle, FiSearch } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button } from "@/components/Button/Button";
import { ImageGallery } from "@/components/ImageGallery/ImageGallery";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { Accordion } from "@/features/detail/Accordion";
import { DetailSkeleton } from "@/features/detail/DetailSkeleton";
import { ShareButton } from "@/features/detail/ShareButton";
import { SimilarProducts } from "@/features/detail/SimilarProducts";
import { DownloadButton } from "@/features/downloads/DownloadButton";
import { FavoriteButton } from "@/features/favorites/FavoriteButton";
import { RecentlyViewed } from "@/features/recent/RecentlyViewed";
import { recentlyViewed } from "@/features/recent/recentStore";
import type { PatternDetail } from "@/types/catalog";
import { getErrorMessage } from "@/utils/errors";
import { formatNumber, formatPatternPrice } from "@/utils/format";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "@/pages/DetailPage.module.scss";

export default function PatternDetailPage() {
  const { slug = "" } = useParams();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["catalog", "pattern-detail", slug],
    queryFn: () => catalogApi.patternDetail(slug),
    staleTime: 60_000,
  });

  useDocumentTitle(data?.name ?? "Pattern");

  if (isLoading) return <DetailSkeleton />;
  if (error || !data) {
    const notFound = isAxiosError(error) && error.response?.status === 404;
    return (
      <div className={styles.page}>
        <StateMessage
          icon={notFound ? FiSearch : FiAlertCircle}
          title={notFound ? "Pattern topilmadi" : "Yuklab bo'lmadi"}
          text={notFound ? "U o'chirilgan yoki havola noto'g'ri bo'lishi mumkin." : getErrorMessage(error)}
          action={
            notFound ? (
              <Link to="/patterns" className={styles.textLink}>
                Barcha patternlarga o'tish
              </Link>
            ) : (
              <Button variant="secondary" onClick={() => refetch()}>
                Qayta urinish
              </Button>
            )
          }
        />
      </div>
    );
  }

  return <PatternView key={data.id} data={data} />;
}

function PatternView({ data }: { data: PatternDetail }) {
  const images = data.files.filter((f) => f.file_type === "image");
  const main = [...images].sort((a, b) => Number(b.is_main) - Number(a.is_main))[0];
  const price = formatPatternPrice(data.price);

  useEffect(() => {
    recentlyViewed.add({
      kind: "patterns",
      id: data.id,
      slug: data.slug,
      name: data.name,
      image: main ? (main.thumb_url ?? main.url) : null,
      price,
      meta: `${data.gender.name} · ${data.season.name}`,
    });
  }, [data, main, price]);

  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Bosh sahifa", to: "/" },
          { label: "Patternlar", to: "/patterns" },
          { label: data.gender.name, to: `/patterns?gender=${data.gender.id}` },
          { label: data.name },
        ]}
      />

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <ImageGallery images={images} alt={data.name} />
        </div>

        <div className={styles.info}>
          <div className={styles.brand}>{data.brand ? `${data.brand} · Pattern` : "Pattern (andoza)"}</div>
          <h1 className={styles.title}>{data.name}</h1>

          <div className={styles.metaLinks}>
            <Link to={`/patterns?gender=${data.gender.id}`}>{data.gender.name}</Link>
            <Link to={`/patterns?season=${data.season.id}`}>{data.season.name}</Link>
          </div>

          <div className={styles.priceRow}>
            <span className={styles.price}>{price}</span>
          </div>

          <div className={styles.actions}>
            <FavoriteButton kind="patterns" id={data.id} variant="full" />
            <ShareButton title={data.name} />
          </div>

          {data.has_download && (
            <div className={styles.download}>
              <DownloadButton patternId={data.id} slug={data.slug} />
            </div>
          )}

          <div className={styles.accordions}>
            {data.description && (
              <Accordion title="Tavsif" defaultOpen>
                <p className={styles.description}>{data.description}</p>
              </Accordion>
            )}
            <Accordion title="Tafsilotlar" defaultOpen={!data.description}>
              <dl className={styles.specs}>
                {data.brand && (
                  <>
                    <dt>Brend</dt>
                    <dd>{data.brand}</dd>
                  </>
                )}
                {data.material && (
                  <>
                    <dt>Material</dt>
                    <dd>{data.material}</dd>
                  </>
                )}
                <dt>Kim uchun</dt>
                <dd>{data.gender.name}</dd>
                <dt>Fasl</dt>
                <dd>{data.season.name}</dd>
                <dt>Ko'rishlar</dt>
                <dd className="num">{formatNumber(data.views_count)}</dd>
              </dl>
            </Accordion>
            {data.clothes.length > 0 && (
              <Accordion title={`Mos kiyimlar (${data.clothes.length})`} defaultOpen>
                <p className={styles.relatedNote}>Shu andoza bilan tikiladigan tayyor kiyimlar:</p>
                <ul className={styles.relatedList}>
                  {data.clothes.map((c) => (
                    <li key={c.id}>
                      <Link to={`/clothes/${c.slug}`}>{c.name}</Link>
                    </li>
                  ))}
                </ul>
              </Accordion>
            )}
          </div>

          {data.tags.length > 0 && (
            <div className={styles.tags}>
              {data.tags.map((t) => (
                <Link key={t.id} to={`/patterns?tag=${t.slug}`} className={styles.tag}>
                  #{t.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <SimilarProducts kind="patterns" excludeId={data.id} genderId={data.gender.id} seasonId={data.season.id} />
      <RecentlyViewed exclude={{ kind: "patterns", id: data.id }} />

      <div className={styles.stickyBar}>
        <div className={styles.stickyInfo}>
          <span className={styles.stickyName}>{data.name}</span>
          <span className={styles.stickyPrice}>{price}</span>
        </div>
        <FavoriteButton kind="patterns" id={data.id} />
      </div>
    </div>
  );
}
