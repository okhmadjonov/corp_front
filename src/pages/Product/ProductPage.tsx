import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { FiCheck, FiDownload, FiEye, FiFileText, FiHeart, FiImage, FiLock, FiShare2, FiShoppingBag } from "react-icons/fi";
import { PiPrinter, PiRuler, PiShieldCheck } from "react-icons/pi";
import { Breadcrumbs } from "@/components/Breadcrumbs/Breadcrumbs";
import { Button, ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { ImageGallery } from "@/components/ImageGallery/ImageGallery";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { ProductRail } from "@/components/ProductRail/ProductRail";
import { SeasonIcon } from "@/components/SeasonIcon/SeasonIcon";
import { useToast } from "@/components/Toast/toast";
import { fetchProductDetail } from "@/api/catalog";
import { isDemo } from "@/api/mode";
import { useI18n } from "@/i18n/i18n";
import { ageOf, findProduct, genderOf, GENDERS, isNew, PRODUCTS, SEASONS, typeOf } from "@/mock/data";
import { useShop } from "@/store/shop";
import { useProductActions } from "@/store/useProductActions";
import { catalogUrl } from "@/utils/catalog";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./ProductPage.module.scss";

export default function ProductPage() {
  const { slug = "" } = useParams();
  const { t, pick, price, lang } = useI18n();
  const shop = useShop();
  const actions = useProductActions();
  const toast = useToast();
  const base = findProduct(slug);
  // live: tavsif, barcha rasmlar va fayllar faqat mahsulot sahifasida so'raladi (katalogda yo'q)
  const detail = useQuery({
    queryKey: ["product", slug, lang],
    queryFn: () => fetchProductDetail(slug, lang),
    enabled: !isDemo() && base !== undefined,
    staleTime: 60_000,
  });
  const p = base && detail.data ? { ...base, ...detail.data } : base;
  useDocumentTitle(p ? pick(p.name) : t("product.notFound"));

  if (!p) {
    return (
      <div className={styles.page}>
        <EmptyState
          icon={<FiFileText />}
          title={t("product.notFound")}
          action={
<ButtonLink to="/catalog">{t("cart.toCatalog")}</ButtonLink>
          }
        />
      </div>
    );
  }

  const gender = GENDERS.find((g) => g.slug === genderOf(p))!;
  const age = ageOf(p.age);
  const type = typeOf(p.type);
  const free = p.price === 0;
  const owned = shop.isOwned(p.id);
  const inCart = shop.inCart(p.id);
  const favorite = shop.isFavorite(p.id);
  const totalPages = p.files.reduce((n, f) => n + f.pages, 0);

  const similar = PRODUCTS.filter((x) => x.id !== p.id && (x.type === p.type || x.age === p.age)).slice(0, 10);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t("product.linkCopied"));
    } catch {
      /* clipboard ruxsat berilmagan */
    }
  };

  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: t("common.home"), to: "/" },
          { label: pick(gender.name), to: catalogUrl({ gender: gender.slug }) },
          { label: pick(type.name), to: catalogUrl({ gender: gender.slug, type: type.slug }) },
          { label: pick(p.name) },
        ]}
      />

      <div className={styles.top}>
        <div className={styles.galleryCol}>
          <ImageGallery images={p.images} alt={pick(p.name)} />
        </div>

        <div className={styles.info}>
          <div className={styles.badges}>
            {free && <span className={`${styles.badge} ${styles.badgeFree}`}>{t("common.free")}</span>}
            {isNew(p) && <span className={styles.badge}>{t("common.new")}</span>}
            <span className={styles.views}>
              <FiEye aria-hidden="true" /> {t("product.views", { n: p.views.toLocaleString("ru-RU") })}
            </span>
          </div>

          <h1 className={styles.name}>{pick(p.name)}</h1>
          <p className={styles.sub}>
            {pick(gender.name)} · {pick(age.name)} · {t("card.sizes", { sizes: p.sizeRange })}
          </p>

          <div className={styles.buyBox}>
            <p className={`${styles.price} ${free ? styles.priceFree : ""}`}>{price(p.price)}</p>

            <div className={styles.buttons}>
              {owned ? (
                <Button size="lg" block icon={<FiDownload />} onClick={() => actions.download(p)} className={styles.ownedBtn}>
                  {t("product.download")}
                </Button>
              ) : free ? (
                <Button size="lg" block icon={<FiDownload />} onClick={() => actions.getFree(p)}>
                  {t("product.getFree")}
                </Button>
              ) : inCart ? (
                <Link to="/cart" className={styles.linkBtn}>
                  <FiCheck aria-hidden="true" /> {t("product.inCart")}
                </Link>
              ) : (
                <Button size="lg" block icon={<FiShoppingBag />} onClick={() => actions.addToCart(p)}>
                  {t("product.buy")}
                </Button>
              )}
              <button
                type="button"
                className={`${styles.iconBtn} ${favorite ? styles.iconBtnOn : ""}`}
                onClick={() => actions.toggleFavorite(p)}
                aria-pressed={favorite}
                aria-label={favorite ? t("card.removeFavorite") : t("card.addFavorite")}
              >
                <FiHeart aria-hidden="true" />
              </button>
              <button type="button" className={styles.iconBtn} onClick={share} aria-label={t("product.share")}>
                <FiShare2 aria-hidden="true" />
              </button>
            </div>
            {owned && (
              <p className={styles.owned}>
                <FiCheck aria-hidden="true" /> {t("product.owned")}
              </p>
            )}

            <ul className={styles.guarantees}>
              <li><PiRuler aria-hidden="true" /> {t("product.guarantee1")}</li>
              <li><PiPrinter aria-hidden="true" /> {t("product.guarantee2")}</li>
              <li><PiShieldCheck aria-hidden="true" /> {t("product.guarantee3")}</li>
            </ul>
          </div>

          <h2 className={styles.h2}>{t("product.specs")}</h2>
          <dl className={styles.specs}>
            <div>
              <dt>{t("product.gender")}</dt>
              <dd><Link to={catalogUrl({ gender: gender.slug })}>{pick(gender.name)}</Link></dd>
            </div>
            <div>
              <dt>{t("product.age")}</dt>
              <dd><Link to={catalogUrl({ gender: gender.slug, age: age.slug })}>{pick(age.name)}</Link></dd>
            </div>
            <div>
              <dt>{t("product.type")}</dt>
              <dd><Link to={catalogUrl({ type: type.slug })}>{pick(type.name)}</Link></dd>
            </div>
            <div>
              <dt>{t("product.season")}</dt>
              <dd className={styles.seasons}>
                {SEASONS.filter((s) => p.seasons.includes(s.slug)).map((s) => (
                  <Link key={s.slug} to={catalogUrl({ season: s.slug })}>
                    <SeasonIcon season={s.slug} /> {pick(s.name)}
                  </Link>
                ))}
              </dd>
            </div>
            <div>
              <dt>{t("product.sizes")}</dt>
              <dd>{p.sizeRange}</dd>
            </div>
            <div>
              <dt>{t("product.format")}</dt>
              <dd>
                PDF (A4) ·{" "}
                {totalPages > 0 ? t("product.pages", { n: totalPages }) : t("product.filesCount", { n: p.files.length })}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className={styles.bottom}>
        <section>
          <h2 className={styles.h2}>{t("product.details")}</h2>
          <p className={styles.description}>{pick(p.description)}</p>

          <h2 className={styles.h2}>{t("product.sketchTitle")}</h2>
          <figure className={styles.sketch}>
            <div className={styles.sketchPaper}>
              <PatternSketch type={p.type} caption={p.sizeRange} />
            </div>
            <figcaption>{t("product.sketchNote")}</figcaption>
          </figure>
        </section>

        <section>
          <h2 className={styles.h2}>{t("product.files")}</h2>
          <ul className={styles.files}>
            {p.files.map((f) => (
              <li key={f.id ?? f.name} className={owned ? styles.fileOpen : undefined}>
                <span className={styles.fileIcon}>{f.type === "Pdf" ? <FiFileText /> : <FiImage />}</span>
                <span className={styles.fileName}>
                  {f.name}
                  <small>
                    {f.type === "Pdf" ? (f.pages > 0 ? t("product.pages", { n: f.pages }) : "PDF") : "JPG"} ·{" "}
                    {f.sizeKb < 1024 ? `${f.sizeKb} KB` : `${(f.sizeKb / 1024).toFixed(1)} MB`}
                  </small>
                </span>
                {owned ? (
                  <button type="button" className={styles.fileBtn} onClick={() => actions.download(p, f.id)} aria-label={t("product.download")}>
                    <FiDownload aria-hidden="true" />
                  </button>
                ) : (
                  <FiLock className={styles.lock} aria-hidden="true" />
                )}
              </li>
            ))}
          </ul>
          {!owned && (
            <p className={styles.filesHint}>
              <FiLock aria-hidden="true" /> {free ? t("product.filesFreeHint") : t("product.filesHint")}
            </p>
          )}
        </section>
      </div>

      <ProductRail title={t("product.similar")} products={similar} />
    </div>
  );
}
