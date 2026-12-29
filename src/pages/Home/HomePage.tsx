import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiSearch, FiShoppingBag } from "react-icons/fi";
import {
  PiClockCounterClockwise,
  PiNeedle,
  PiTShirt,
  PiFilePdf,
  PiListNumbers,
  PiPrinter,
  PiQuotesFill,
  PiRuler,
  PiScissors,
} from "react-icons/pi";
import { CollectionCards } from "@/components/CollectionCards/CollectionCards";
import { PatternSketch } from "@/components/PatternSketch/PatternSketch";
import { ProductRail } from "@/components/ProductRail/ProductRail";
import { SeasonIcon } from "@/components/SeasonIcon/SeasonIcon";
import { isDemo } from "@/api/mode";
import type { DictKey } from "@/i18n/dict";
import { useI18n } from "@/i18n/i18n";
import {
  AGE_CATEGORIES,
  CLOTHING_TYPES,
  findProduct,
  GENDERS,
  HERO_IMAGES,
  PRODUCTS,
  SEASONS,
  type Product,
} from "@/mock/data";
import { catalogUrl, filterProducts, sortProducts } from "@/utils/catalog";
import { collectionProducts, findCollection } from "@/utils/collections";
import { useRecentlyViewed } from "@/utils/recent";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./HomePage.module.scss";

const SLIDES: { key: "hero1" | "hero2" | "hero3"; image: string; to: string; tone: string; sketch: string }[] = [
  { key: "hero1", image: HERO_IMAGES.rack, to: catalogUrl(), tone: styles.tone1, sketch: "dress" },
  { key: "hero2", image: HERO_IMAGES.flatlay, to: catalogUrl({ price: "free" }), tone: styles.tone2, sketch: "tshirt" },
  { key: "hero3", image: HERO_IMAGES.coats, to: catalogUrl({ season: "winter" }), tone: styles.tone3, sketch: "coat" },
];

/** Sarlavhaning oxirgi so'zi kursivda: "Kiyimni o'zingiz <em>tiking</em>" */
function Accent({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)} <em>{text.slice(i + 1)}</em>
    </>
  );
}

function Hero() {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 7000);
    return () => window.clearInterval(id);
  }, [paused]);

  const go = (dir: number) => setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);

  return (
    <div
      className={styles.hero}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {SLIDES.map((s, i) => (
        <div
          key={s.key}
          className={`${styles.slide} ${s.tone} ${i === index ? `${styles.slideActive} drawn` : ""}`}
          aria-hidden={i !== index}
        >
          <img className={styles.slideImg} src={s.image} alt="" loading={i === 0 ? "eager" : "lazy"} />
          <div className={styles.slideSketch}>
            <PatternSketch type={s.sketch} variant="lines" />
          </div>
          <div className={styles.slideText}>
            <p className={styles.heroEyebrow}>{t("brand.tagline")}</p>
            {i === 0 ? (
              <h1>
                <Accent text={t(`home.${s.key}.title` as DictKey)} />
              </h1>
            ) : (
              <h2 className={styles.slideTitle}>
                <Accent text={t(`home.${s.key}.title` as DictKey)} />
              </h2>
            )}
            <p>{t(`home.${s.key}.text` as DictKey)}</p>
            <Link to={s.to} className={styles.slideCta} tabIndex={i === index ? 0 : -1}>
              {t(`home.${s.key}.cta` as DictKey)} <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      ))}
      <div className={styles.heroNav}>
        <button type="button" className={styles.heroArrow} onClick={() => go(-1)} aria-label="←">
          <FiChevronLeft aria-hidden="true" />
        </button>
        <button type="button" className={styles.heroArrow} onClick={() => go(1)} aria-label="→">
          <FiChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className={styles.dots}>
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={i === index ? styles.dotActive : undefined}
            onClick={() => setIndex(i)}
            aria-label={`${i + 1}`}
          >
            {i === index && !paused && <span className={styles.dotFill} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function SectionHead({ eyebrow, title, center }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <header className={`${styles.head} ${center ? styles.headCenter : ""}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={styles.h2}>{title}</h2>
    </header>
  );
}

/** "Lekalo ichida nima bor?" — chizma, o'lchamlar jadvali va yo'riqnoma varaqlari */
function Inside() {
  const { t } = useI18n();
  const items = [
    { icon: PiFilePdf, n: 1 },
    { icon: PiListNumbers, n: 2 },
    { icon: PiScissors, n: 3 },
  ] as const;
  const sizes = [
    [42, 84, 66, 92],
    [44, 88, 70, 96],
    [46, 92, 74, 100],
    [48, 96, 78, 104],
    [50, 100, 82, 108],
  ];

  return (
    <section className={`${styles.section} ${styles.inside}`} data-reveal>
      <div className={styles.sheets} aria-hidden="true">
        <div className={`${styles.sheet} ${styles.sheetGuide}`}>
          <b>{t("home.inside.guide")}</b>
          <ol>
            {[1, 2, 3, 4].map((n) => (
              <li key={n}>
                <span>{n}</span>
                {t(`home.inside.step${n}` as DictKey)}
                <i />
              </li>
            ))}
          </ol>
        </div>
        <div className={`${styles.sheet} ${styles.sheetSize}`}>
          <b>{t("home.inside.size")}</b>
          <table>
            <thead>
              <tr>
                <th />
                <th>{t("home.inside.bust")}</th>
                <th>{t("home.inside.waist")}</th>
                <th>{t("home.inside.hips")}</th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((r) => (
                <tr key={r[0]}>
                  {r.map((v, i) => (i === 0 ? <th key={i}>{v}</th> : <td key={i}>{v}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={`${styles.sheet} ${styles.sheetPattern}`}>
          <PatternSketch type="dress" caption="42–56" />
        </div>
      </div>

      <div className={styles.insideText}>
        <p className="eyebrow">{t("home.inside.eyebrow")}</p>
        <h2 className={styles.h2}>{t("home.inside.title")}</h2>
        <p className={styles.lead}>{t("home.inside.text")}</p>
        <ul className={styles.insideList}>
          {items.map(({ icon: Icon, n }) => (
            <li key={n}>
              <span className={styles.insideIcon}>
                <Icon aria-hidden="true" />
              </span>
              <span>
                <b>{t(`home.inside.${n}.title` as DictKey)}</b>
                {t(`home.inside.${n}.text` as DictKey)}
              </span>
            </li>
          ))}
        </ul>
        <Link to={catalogUrl({ price: "free" })} className={styles.btnPrimary}>
          {t("home.inside.cta")} <FiArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** Sharhlar — hozircha faqat demo rejimda va "namunaviy" belgisi bilan (haqiqiy sharhlar manbai yo'q) */
function Reviews() {
  const { t, pick } = useI18n();
  const list: { n: 1 | 2 | 3; name: string; city: string; product?: Product }[] = [
    { n: 1, name: "Eshbibi", city: "Toshkent", product: findProduct("ayollar-gulli-uzun-koylak") },
    { n: 2, name: "Toshbibi", city: "Samarqand", product: findProduct("qizcha-qizil-koylak") },
    { n: 3, name: "Jane Doe", city: "Farg'ona", product: findProduct("erkaklar-klassik-shim") },
  ];
  if (!isDemo() || list.some((r) => !r.product)) return null;

  return (
    <section className={styles.section} data-reveal>
      <div className={styles.headRow}>
        <SectionHead eyebrow={t("home.reviews.eyebrow")} title={t("home.reviews.title")} />
        <span className={styles.sampleTag}>{t("home.reviews.sample")}</span>
      </div>
      <div className={styles.reviews}>
        {list.map(({ n, name, city, product }) => (
          <figure key={n} className={styles.review}>
            <PiQuotesFill className={styles.quote} aria-hidden="true" />
            <blockquote>{t(`home.reviews.${n}.text` as DictKey)}</blockquote>
            <figcaption>
              <Link to={`/p/${product!.slug}`} className={styles.reviewImg} tabIndex={-1} aria-hidden="true">
                <img src={product!.images[0].replace("w=800", "w=200")} alt="" loading="lazy" />
              </Link>
              <span>
                <b>
                  {name} · {city}
                </b>
                <Link to={`/p/${product!.slug}`}>{pick(product!.name)}</Link>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** "Birinchi marta tikayapsizmi?" — oson turlar, tekinlar birinchi */
function Beginner() {
  const { t, pick, price } = useI18n();
  const picks = collectionProducts(findCollection("beginners")!).slice(0, 3);
  if (picks.length === 0) return null;
  const tips = [
    { icon: PiTShirt, n: 1 },
    { icon: PiPrinter, n: 2 },
    { icon: PiNeedle, n: 3 },
  ] as const;

  return (
    <section className={`${styles.section} ${styles.beginner}`} data-reveal>
      <div className={styles.beginnerText}>
        <p className="eyebrow">{t("home.beginner.eyebrow")}</p>
        <h2 className={styles.h2}>{t("home.beginner.title")}</h2>
        <p className={styles.lead}>{t("home.beginner.text")}</p>
        <ul className={styles.beginnerTips}>
          {tips.map(({ icon: Icon, n }) => (
            <li key={n}>
              <Icon aria-hidden="true" />
              <span>{t(`home.beginner.tip${n}` as DictKey)}</span>
            </li>
          ))}
        </ul>
        <div className={styles.beginnerBtns}>
          <Link to="/collections/beginners" className={styles.btnPrimary}>
            {t("home.beginner.cta")} <FiArrowRight aria-hidden="true" />
          </Link>
          <Link to="/help/measure" className={styles.btnGhost}>
            {t("home.beginner.measure")}
          </Link>
        </div>
      </div>
      <div className={styles.beginnerPicks}>
        {picks.map((p, i) => (
          <Link key={p.id} to={`/p/${p.slug}`} className={styles.pick} style={{ ["--r" as string]: `${(i - 1) * 3}deg` }}>
            <span className={styles.pickImg}>
              <img src={p.images[0]?.replace("w=800", "w=400")} alt="" loading="lazy" />
              {p.price === 0 && <span className={styles.pickFree}>{t("common.free")}</span>}
            </span>
            <b>{pick(p.name)}</b>
            <span className={p.price === 0 ? styles.pickPriceFree : undefined}>{price(p.price)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { t, pick } = useI18n();
  useDocumentTitle();
  const recent = useRecentlyViewed();

  const newest = sortProducts(PRODUCTS, "new").slice(0, 10);
  const newestIds = new Set(newest.map((p) => p.id));
  // "Ko'p ko'rilganlar" — pulli va "Yangi"larda bo'lmaganlar, qatorlar takrorlanmasin
  const popularPool = PRODUCTS.filter((p) => p.price > 0 && !newestIds.has(p.id));
  const popular = sortProducts(popularPool.length >= 4 ? popularPool : PRODUCTS, "popular").slice(0, 10);
  const free = filterProducts({ price: "free" });
  // demo'da tanlangan rasmlar; live'da birinchi tekin va eng yangi lekalo
  const poncho = findProduct("ayollar-trikotaj-poncho") ?? free[0];
  const coat = findProduct("ayollar-belbogli-palto") ?? newest[0];

  const trust = [
    { icon: PiPrinter, n: 1 },
    { icon: PiRuler, n: 2 },
    { icon: PiListNumbers, n: 3 },
    { icon: PiClockCounterClockwise, n: 4 },
  ] as const;

  const steps = [
    { icon: FiSearch, n: 1 },
    { icon: FiShoppingBag, n: 2 },
    { icon: PiScissors, n: 3 },
  ] as const;

  return (
    <div className={styles.page}>
      <section className={styles.top}>
        <Hero />
        <div className={styles.side}>
          {free.length > 0 && (
            <Link to={catalogUrl({ price: "free" })} className={`${styles.promo} ${styles.promoFree}`}>
              <span className={styles.promoText}>
                <small>{t("home.eyebrow.free")}</small>
                <b>{t("home.free")}</b>
                <span>{t("home.genderCount", { n: free.length })}</span>
              </span>
              {poncho?.images[0] && <img src={poncho.images[0].replace("w=800", "w=400")} alt="" />}
            </Link>
          )}
          {coat && (
            <Link to={`/p/${coat.slug}`} className={styles.promo}>
              <span className={styles.promoText}>
                <small>{t("home.eyebrow.new")}</small>
                <b>{pick(coat.name)}</b>
                <span className={styles.promoMore}>
                  <FiArrowRight aria-hidden="true" />
                </span>
              </span>
              {coat.images[0] && <img src={coat.images[0].replace("w=800", "w=400")} alt="" />}
            </Link>
          )}
        </div>
      </section>

      <ul className={styles.trust}>
        {trust.map(({ icon: Icon, n }) => (
          <li key={n}>
            <Icon aria-hidden="true" />
            <span>
              <b>{t(`home.trust.${n}.title` as DictKey)}</b>
              {t(`home.trust.${n}.text` as DictKey)}
            </span>
          </li>
        ))}
      </ul>

      <section className={styles.section} data-reveal>
        <SectionHead eyebrow={t("home.eyebrow.collection")} title={t("home.genders")} />
        <div className={styles.genders}>
          {GENDERS.map((g) => (
            <Link key={g.slug} to={catalogUrl({ gender: g.slug })} className={styles.gender}>
              <img src={g.image} alt="" loading="lazy" />
              <span className={styles.genderText}>
                <b>{pick(g.name)}</b>
                <span>{t("home.genderCount", { n: filterProducts({ gender: g.slug }).length })}</span>
              </span>
              <span className={styles.genderArrow}>
                <FiArrowRight aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <ProductRail eyebrow={t("recent.eyebrow")} title={t("recent.title")} products={recent} />

      <ProductRail eyebrow={t("home.eyebrow.new")} title={t("home.new")} products={newest} moreTo={catalogUrl()} />

      <Inside />

      <section className={styles.section} data-reveal>
        <SectionHead eyebrow={t("home.eyebrow.season")} title={t("home.seasons")} />
        <div className={styles.seasons}>
          {SEASONS.map((s) => (
            <Link key={s.slug} to={catalogUrl({ season: s.slug })} className={styles.season}>
              <img src={s.image} alt="" loading="lazy" />
              <span className={styles.seasonText}>
                <span className={styles.seasonIcon}>
                  <SeasonIcon season={s.slug} />
                </span>
                <b>{pick(s.name)}</b>
                <span>{t("home.genderCount", { n: filterProducts({ season: s.slug }).length })}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section} data-reveal>
        <div className={styles.headRow}>
          <SectionHead eyebrow={t("coll.eyebrow")} title={t("coll.homeTitle")} />
          <Link to="/collections" className={styles.headLink}>
            {t("common.viewAll")} <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
        <CollectionCards />
      </section>

      <Beginner />

      <ProductRail
        eyebrow={t("home.eyebrow.free")}
        title={t("home.free")}
        products={free}
        moreTo={catalogUrl({ price: "free" })}
      />
      <ProductRail
        eyebrow={t("home.eyebrow.popular")}
        title={t("home.popular")}
        products={popular}
        moreTo={`${catalogUrl()}?sort=popular`}
      />

      <section className={styles.section} id="how" data-reveal>
        <SectionHead eyebrow={t("home.eyebrow.how")} title={t("home.how.title")} />
        <ol className={styles.steps}>
          {steps.map(({ icon: Icon, n }) => (
            <li key={n} className={styles.step}>
              <span className={styles.stepIcon}>
                <Icon aria-hidden="true" />
              </span>
              <span className={styles.stepNum}>0{n}</span>
              <h3>{t(`home.how.${n}.title` as DictKey)}</h3>
              <p>{t(`home.how.${n}.text` as DictKey)}</p>
            </li>
          ))}
        </ol>
      </section>

      <Reviews />

      <section className={styles.stats} data-reveal>
        <div>
          <b>{PRODUCTS.length}</b>
          <span>{t("home.stats.patterns")}</span>
        </div>
        <div>
          <b>{free.length}</b>
          <span>{t("home.stats.free")}</span>
        </div>
        <div>
          <b>{CLOTHING_TYPES.length}</b>
          <span>{t("home.stats.types")}</span>
        </div>
        <div>
          <b>{AGE_CATEGORIES.length}</b>
          <span>{t("home.stats.ages")}</span>
        </div>
      </section>
    </div>
  );
}
