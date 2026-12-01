import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { FiAlertCircle, FiCheckCircle, FiSearch, FiXCircle } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button } from "@/components/Button/Button";
import { ImageGallery } from "@/components/ImageGallery/ImageGallery";
import { StateMessage } from "@/components/StateMessage/StateMessage";
import { Accordion } from "@/features/detail/Accordion";
import { DetailSkeleton } from "@/features/detail/DetailSkeleton";
import { ShareButton } from "@/features/detail/ShareButton";
import { SimilarProducts } from "@/features/detail/SimilarProducts";
import { FavoriteButton } from "@/features/favorites/FavoriteButton";
import { RecentlyViewed } from "@/features/recent/RecentlyViewed";
import { recentlyViewed } from "@/features/recent/recentStore";
import type { ClothesDetail } from "@/types/catalog";
import { getErrorMessage } from "@/utils/errors";
import { formatNumber, formatPrice, formatPriceRange } from "@/utils/format";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "@/pages/DetailPage.module.scss";

const LOW_STOCK = 5;

export default function ClothesDetailPage() {
  const { slug = "" } = useParams();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["catalog", "clothes-detail", slug],
    queryFn: () => catalogApi.clothesDetail(slug),
    staleTime: 60_000, // har qaytganda ko'rishlar sonini oshirib yubormaslik uchun
  });

  useDocumentTitle(data?.name ?? "Kiyim");

  if (isLoading) return <DetailSkeleton />;
  if (error || !data) {
    const notFound = isAxiosError(error) && error.response?.status === 404;
    return (
      <div className={styles.page}>
        <StateMessage
          icon={notFound ? FiSearch : FiAlertCircle}
          title={notFound ? "Kiyim topilmadi" : "Yuklab bo'lmadi"}
          text={notFound ? "U o'chirilgan yoki havola noto'g'ri bo'lishi mumkin." : getErrorMessage(error)}
          action={
            notFound ? (
              <Link to="/clothes" className={styles.textLink}>
                Barcha kiyimlarga o'tish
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

  return <ClothesView key={data.id} data={data} />;
}

function ClothesView({ data }: { data: ClothesDetail }) {
  const variants = data.variants;
  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);

  const [pickedColor, setPickedColor] = useState<string | null>(null);
  const [pickedSize, setPickedSize] = useState<string | null>(null);

  // tanlanmagan bo'lsa: omborda bor birinchi variant
  const firstInStock = variants.find((v) => v.stock_quantity > 0) ?? variants[0];
  const color = pickedColor && colors.includes(pickedColor) ? pickedColor : firstInStock?.color;
  const colorVariants = variants.filter((v) => v.color === color);
  const size =
    pickedSize && colorVariants.some((v) => v.size === pickedSize)
      ? pickedSize
      : (colorVariants.find((v) => v.stock_quantity > 0) ?? colorVariants[0])?.size;
  const variant = colorVariants.find((v) => v.size === size);
  const range = formatPriceRange(variants.map((v) => v.price));
  const mainImage = [...data.images].sort((a, b) => Number(b.is_main) - Number(a.is_main))[0];

  useEffect(() => {
    recentlyViewed.add({
      kind: "clothes",
      id: data.id,
      slug: data.slug,
      name: data.name,
      image: mainImage ? (mainImage.thumb_url ?? mainImage.url) : null,
      price: range,
      meta: `${data.gender.name} · ${data.season.name}`,
    });
  }, [data, mainImage, range]);

  const priceText = variant ? formatPrice(variant.price) : range;

  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Bosh sahifa", to: "/" },
          { label: "Kiyimlar", to: "/clothes" },
          { label: data.gender.name, to: `/clothes?gender=${data.gender.id}` },
          { label: data.name },
        ]}
      />

      <div className={styles.layout}>
        <div className={styles.gallery}>
          <ImageGallery images={data.images} alt={data.name} />
        </div>

        <div className={styles.info}>
          {data.brand && <div className={styles.brand}>{data.brand}</div>}
          <h1 className={styles.title}>{data.name}</h1>

          <div className={styles.metaLinks}>
            <Link to={`/clothes?gender=${data.gender.id}`}>{data.gender.name}</Link>
            <Link to={`/clothes?season=${data.season.id}`}>{data.season.name}</Link>
          </div>

          <div className={styles.priceRow}>
            <span className={styles.price}>{priceText ?? "Narx ko'rsatilmagan"}</span>
            {variant && range && range !== priceText && <span className={styles.priceHint}>Barcha variantlar: {range}</span>}
          </div>

          {colors.length > 0 && (
            <div className={styles.picker}>
              <div className={styles.pickerLabel}>
                Rang: <b>{color}</b>
              </div>
              <div className={styles.options} role="radiogroup" aria-label="Rang">
                {colors.map((c) => {
                  const any = variants.some((v) => v.color === c && v.stock_quantity > 0);
                  return (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={c === color}
                      className={[styles.option, c === color && styles.optionOn, !any && styles.optionOff]
                        .filter(Boolean)
                        .join(" ")}
                      title={any ? undefined : "Bu rangdagi barcha o'lchamlar tugagan"}
                      onClick={() => setPickedColor(c)}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {colorVariants.length > 0 && (
            <div className={styles.picker}>
              <div className={styles.pickerLabel}>
                O'lcham: <b>{size}</b>
              </div>
              <div className={styles.options} role="radiogroup" aria-label="O'lcham">
                {colorVariants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={v.size === size}
                    className={[
                      styles.option,
                      styles.sizeOption,
                      v.size === size && styles.optionOn,
                      v.stock_quantity === 0 && styles.optionOff,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    title={v.stock_quantity === 0 ? "Tugagan" : undefined}
                    onClick={() => setPickedSize(v.size)}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {variant && (
            <div
              className={`${styles.stock} ${
                variant.stock_quantity === 0 ? styles.out : variant.stock_quantity <= LOW_STOCK ? styles.low : styles.in
              }`}
            >
              {variant.stock_quantity === 0 ? (
                <>
                  <FiXCircle aria-hidden="true" /> Bu variant hozircha tugagan
                </>
              ) : (
                <>
                  <FiCheckCircle aria-hidden="true" />
                  {variant.stock_quantity <= LOW_STOCK
                    ? `Omborda oz qoldi: ${variant.stock_quantity} dona`
                    : `Omborda bor: ${formatNumber(variant.stock_quantity)} dona`}
                </>
              )}
            </div>
          )}

          <div className={styles.actions}>
            <FavoriteButton kind="clothes" id={data.id} variant="full" />
            <ShareButton title={data.name} />
          </div>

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
                {variant && (
                  <>
                    <dt>Artikul</dt>
                    <dd className={styles.sku}>{variant.sku}</dd>
                  </>
                )}
                <dt>Ko'rishlar</dt>
                <dd className="num">{formatNumber(data.views_count)}</dd>
              </dl>
            </Accordion>
            {data.patterns.length > 0 && (
              <Accordion title={`Patternlar (${data.patterns.length})`} defaultOpen>
                <p className={styles.relatedNote}>Bu kiyimni o'zingiz tikishingiz uchun andozalar:</p>
                <ul className={styles.relatedList}>
                  {data.patterns.map((p) => (
                    <li key={p.id}>
                      <Link to={`/patterns/${p.slug}`}>{p.name}</Link>
                    </li>
                  ))}
                </ul>
              </Accordion>
            )}
          </div>

          {data.tags.length > 0 && (
            <div className={styles.tags}>
              {data.tags.map((t) => (
                <Link key={t.id} to={`/clothes?tag=${t.slug}`} className={styles.tag}>
                  #{t.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <SimilarProducts kind="clothes" excludeId={data.id} genderId={data.gender.id} seasonId={data.season.id} />
      <RecentlyViewed exclude={{ kind: "clothes", id: data.id }} />

      {/* telefonda pastda yopishib turadigan panel */}
      <div className={styles.stickyBar}>
        <div className={styles.stickyInfo}>
          <span className={styles.stickyName}>{data.name}</span>
          <span className={styles.stickyPrice}>{priceText ?? "Narx ko'rsatilmagan"}</span>
        </div>
        <FavoriteButton kind="clothes" id={data.id} />
      </div>
    </div>
  );
}
