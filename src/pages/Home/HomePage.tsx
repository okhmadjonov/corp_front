import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiChevronLeft, FiChevronRight, FiSearch, FiShoppingBag } from "react-icons/fi";
import { PiPrinter, PiRuler, PiScissors } from "react-icons/pi";
import { ProductRail } from "@/components/ProductRail/ProductRail";
import { SeasonIcon } from "@/components/SeasonIcon/SeasonIcon";
import type { DictKey } from "@/i18n/dict";
import { useI18n } from "@/i18n/i18n";
import { findProduct, GENDERS, HERO_IMAGES, PRODUCTS, SEASONS } from "@/mock/data";
import { catalogUrl, filterProducts, sortProducts } from "@/utils/catalog";
import { useDocumentTitle } from "@/utils/useDocumentTitle";
import styles from "./HomePage.module.scss";

const SLIDES: { key: "hero1" | "hero2" | "hero3"; image: string; to: string; tone: string }[] = [
  { key: "hero1", image: HERO_IMAGES.rack, to: catalogUrl(), tone: styles.tone1 },
  { key: "hero2", image: HERO_IMAGES.flatlay, to: catalogUrl({ price: "free" }), tone: styles.tone2 },
  { key: "hero3", image: HERO_IMAGES.coats, to: catalogUrl({ season: "winter" }), tone: styles.tone3 },
];

function Hero() {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 6000);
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
          className={`${styles.slide} ${s.tone} ${i === index ? styles.slideActive : ""}`}
          aria-hidden={i !== index}
        >
          <div className={styles.slideText}>
            <h1>{t(`home.${s.key}.title` as DictKey)}</h1>
            <p>{t(`home.${s.key}.text` as DictKey)}</p>
            <Link to={s.to} className={styles.slideCta} tabIndex={i === index ? 0 : -1}>
              {t(`home.${s.key}.cta` as DictKey)} <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
          <img className={styles.slideImg} src={s.image} alt="" loading={i === 0 ? "eager" : "lazy"} />
        </div>
      ))}
      <button type="button" className={`${styles.heroArrow} ${styles.prev}`} onClick={() => go(-1)} aria-label="←">
        <FiChevronLeft aria-hidden="true" />
      </button>
      <button type="button" className={`${styles.heroArrow} ${styles.next}`} onClick={() => go(1)} aria-label="→">
        <FiChevronRight aria-hidden="true" />
      </button>
      <div className={styles.dots}>
        {SLIDES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={i === index ? styles.dotActive : undefined}
            onClick={() => setIndex(i)}
            aria-label={`${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { t, pick } = useI18n();
  useDocumentTitle();

  const newest = sortProducts(PRODUCTS, "new").slice(0, 10);
  const popular = sortProducts(PRODUCTS, "popular").slice(0, 10);
  const free = filterProducts({ price: "free" });
  // demo'da tanlangan rasmlar; live'da birinchi tekin va eng yangi lekalo
  const poncho = findProduct("ayollar-trikotaj-poncho") ?? free[0];
  const coat = findProduct("ayollar-belbogli-palto") ?? newest[0];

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
          <Link to={catalogUrl({ price: "free" })} className={`${styles.promo} ${styles.promoFree}`}>
            <span className={styles.promoText}>
              <b>{t("home.free")}</b>
              {t("home.genderCount", { n: free.length })}
            </span>
            {poncho?.images[0] && <img src={poncho.images[0].replace("w=800", "w=400")} alt="" />}
          </Link>
          <Link to={catalogUrl()} className={styles.promo}>
            <span className={styles.promoText}>
              <b>{t("home.new")}</b>
              {coat && pick(coat.name)}
            </span>
            {coat?.images[0] && <img src={coat.images[0].replace("w=800", "w=400")} alt="" />}
          </Link>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>{t("home.genders")}</h2>
        <div className={styles.genders}>
          {GENDERS.map((g) => (
            <Link key={g.slug} to={catalogUrl({ gender: g.slug })} className={styles.gender}>
              <img src={g.image} alt="" />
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

      <section className={styles.section}>
        <h2 className={styles.h2}>{t("home.seasons")}</h2>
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

      <ProductRail title={t("home.new")} products={newest} moreTo={catalogUrl()} />
      <ProductRail title={t("home.free")} products={free} moreTo={catalogUrl({ price: "free" })} />
      <ProductRail title={t("home.popular")} products={popular} moreTo={`${catalogUrl()}?sort=popular`} />

      <section className={styles.section} id="how">
        <h2 className={styles.h2}>{t("home.how.title")}</h2>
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

      <section className={styles.stats}>
        <div>
          <b>{PRODUCTS.length}+</b>
          <span>{t("home.stats.patterns")}</span>
        </div>
        <div>
          <PiRuler aria-hidden="true" />
          <span>{t("home.stats.sizes")}</span>
        </div>
        <div>
          <PiPrinter aria-hidden="true" />
          <span>{t("home.stats.format")}</span>
        </div>
      </section>
    </div>
  );
}
