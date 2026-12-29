import { useId } from "react";
import { useI18n } from "@/i18n/i18n";
import { toCyrillic } from "@/i18n/translit";
import styles from "./PatternSketch.module.scss";

/*
 * Lekalo chizmasi (SVG): kiyim turiga qarab bo'laklar — oldi, orqa, yeng, yoqa...
 * Haqiqiy lekalo emas, ko'rgazmali sxema: tikuv haqi, ip yo'nalishi, buklam chizig'i.
 * variant="paper" — kartalar va mahsulot sahifasi; variant="lines" — hero'da oq chiziqlar (chizilib chiqadi).
 */

type PieceKey = "front" | "back" | "sleeve" | "collar" | "cuff" | "band" | "pocket" | "hood" | "skirtF" | "skirtB";

interface Shape {
  d: string;
  w: number;
  h: number;
  fold?: [number, number]; // chap qirradagi buklam: y1..y2
}

const bodice = (neck: number, len: number, flare: number): Shape => ({
  d: `M0 ${neck} Q24 ${neck - 2} 34 0 L92 14 Q80 54 102 70 L${110 + flare} ${len} L0 ${len} Z`,
  w: 110 + flare,
  h: len,
  fold: [neck + 6, len - 4],
});
const sleeve = (len: number): Shape => {
  const ta = len > 140 ? 30 : 12;
  return { d: `M0 46 C28 0 122 0 150 46 L${150 - ta} ${len} L${ta} ${len} Z`, w: 150, h: len };
};
const skirt = (len: number, flare: number): Shape => ({
  d: `M${flare + 18} 0 Q${flare + 60} 6 ${flare + 102} 0 L${2 * flare + 120} ${len} Q${flare + 60} ${len + 8} 0 ${len} Z`,
  w: 2 * flare + 120,
  h: len,
});
const legF: Shape = { d: "M0 0 L70 0 L72 30 Q76 50 100 54 L90 240 L26 240 Z", w: 100, h: 240 };
const legB: Shape = { d: "M0 0 L74 0 L78 26 Q86 54 116 60 L100 240 L28 240 Z", w: 116, h: 240 };
const hood: Shape = { d: "M0 150 Q0 0 92 0 Q134 12 124 74 Q114 126 84 150 Z", w: 130, h: 150 };
const collar: Shape = { d: "M0 12 Q60 0 120 12 L118 34 Q60 24 2 34 Z", w: 120, h: 34 };
const band: Shape = { d: "M0 0 H140 V22 H0 Z", w: 140, h: 22 };
const pocket: Shape = { d: "M0 0 H50 V44 Q25 54 0 44 Z", w: 50, h: 52 };

interface Placed {
  k: PieceKey;
  s: Shape;
  x: number;
  y: number;
  sc: number;
  n: number; // nechta bichiladi
}

const P = (k: PieceKey, s: Shape, x: number, y: number, sc: number, n = 1): Placed => ({ k, s, x, y, sc, n });

const LAYOUTS: Record<string, Placed[]> = {
  dress: [
    P("front", bodice(32, 290, 34), 22, 50, 0.78),
    P("back", bodice(8, 290, 34), 160, 50, 0.78),
    P("sleeve", sleeve(80), 24, 304, 0.62, 2),
    P("band", band, 150, 318, 0.9),
  ],
  shirt: [
    P("front", bodice(28, 170, 0), 22, 48, 0.9, 2),
    P("back", bodice(8, 170, 0), 160, 48, 0.9),
    P("sleeve", sleeve(200), 22, 218, 0.62, 2),
    P("collar", collar, 162, 222, 0.9),
    P("cuff", band, 162, 272, 0.62, 2),
    P("pocket", pocket, 190, 306, 0.9),
  ],
  blouse: [
    P("front", bodice(34, 165, 10), 22, 48, 0.9),
    P("back", bodice(8, 165, 10), 160, 48, 0.9),
    P("sleeve", sleeve(120), 22, 222, 0.66, 2),
    P("collar", collar, 162, 236, 0.9),
    P("cuff", band, 162, 290, 0.62, 2),
  ],
  pants: [
    P("front", legF, 26, 50, 1, 2),
    P("back", legB, 152, 50, 1, 2),
    P("band", band, 26, 318, 1),
    P("pocket", pocket, 196, 312, 1, 2),
  ],
  jacket: [
    P("front", bodice(36, 190, 8), 22, 48, 0.85, 2),
    P("back", bodice(8, 190, 8), 160, 48, 0.85),
    P("sleeve", sleeve(200), 22, 226, 0.6, 2),
    P("collar", collar, 162, 226, 0.9),
    P("band", band, 162, 272, 0.9),
    P("pocket", pocket, 200, 304, 0.9, 2),
  ],
  coat: [
    P("front", bodice(40, 300, 26), 22, 48, 0.74, 2),
    P("back", bodice(8, 300, 26), 160, 48, 0.74),
    P("sleeve", sleeve(210), 24, 284, 0.52, 2),
    P("collar", collar, 164, 290, 0.85),
    P("pocket", pocket, 168, 324, 0.7, 2),
  ],
  suit: [
    P("front", bodice(40, 200, 6), 18, 48, 0.68, 2),
    P("back", bodice(8, 200, 6), 106, 48, 0.68),
    P("sleeve", sleeve(200), 196, 48, 0.56, 2),
    P("front", legF, 30, 196, 0.6, 2),
    P("back", legB, 106, 196, 0.6, 2),
    P("collar", collar, 192, 176, 0.75),
    P("pocket", pocket, 210, 216, 0.8, 2),
  ],
  tshirt: [
    P("front", bodice(32, 170, 4), 22, 50, 0.92),
    P("back", bodice(10, 170, 4), 160, 50, 0.92),
    P("sleeve", sleeve(70), 24, 232, 0.66, 2),
    P("band", band, 162, 240, 0.8),
  ],
  sweater: [
    P("front", bodice(28, 170, 0), 22, 48, 0.92),
    P("back", bodice(10, 170, 0), 160, 48, 0.92),
    P("sleeve", sleeve(200), 22, 222, 0.62, 2),
    P("band", band, 162, 226, 0.9),
    P("cuff", band, 162, 260, 0.62, 2),
  ],
  abaya: [
    P("front", bodice(30, 330, 50), 18, 46, 0.68),
    P("back", bodice(8, 330, 50), 156, 46, 0.68),
    P("sleeve", sleeve(220), 30, 284, 0.46, 2),
    P("band", band, 156, 300, 0.9),
  ],
  skirt: [
    P("skirtF", skirt(250, 24), 18, 52, 0.76),
    P("skirtB", skirt(250, 24), 154, 52, 0.76),
    P("band", band, 66, 270, 1.2),
  ],
  hoodie: [
    P("front", bodice(30, 180, 0), 22, 48, 0.86),
    P("back", bodice(10, 180, 0), 160, 48, 0.86),
    P("sleeve", sleeve(200), 22, 218, 0.6, 2),
    P("hood", hood, 162, 214, 0.62, 2),
    P("pocket", { ...pocket, d: "M10 0 H90 L100 44 H0 Z", w: 100 }, 26, 352, 0.8),
  ],
};

const LABELS: Record<PieceKey, [string, string, string]> = {
  front: ["Oldi", "Перед", "Front"],
  back: ["Orqa", "Спинка", "Back"],
  sleeve: ["Yeng", "Рукав", "Sleeve"],
  collar: ["Yoqa", "Воротник", "Collar"],
  cuff: ["Manjet", "Манжета", "Cuff"],
  band: ["Belbog'", "Пояс", "Band"],
  pocket: ["Cho'ntak", "Карман", "Pocket"],
  hood: ["Kapyushon", "Капюшон", "Hood"],
  skirtF: ["Oldi", "Перед", "Front"],
  skirtB: ["Orqa", "Спинка", "Back"],
};
const FOLD: [string, string, string] = ["buklam", "сгиб", "fold"];

interface Props {
  type: string;
  variant?: "paper" | "lines";
  /** sarlavha qatori uchun: masalan "Ko'ylak · 42–56" */
  caption?: string;
  className?: string;
  /** "meet" — butun varaq sig'adi (galereya), "slice" — konteynerni to'ldiradi */
  fit?: "slice" | "meet";
}

export function PatternSketch({ type, variant = "paper", caption, className, fit = "slice" }: Props) {
  const { lang } = useI18n();
  const uid = useId().replace(/:/g, "");
  const li = lang === "ru" ? 1 : lang === "en" ? 2 : 0;
  const tr = (v: string) => (lang === "uz-Cyrl" ? toCyrillic(v) : v);
  const pieces = LAYOUTS[type] ?? LAYOUTS.dress;
  const paper = variant === "paper";

  return (
    <svg
      viewBox="0 0 300 400"
      className={`${styles.svg} ${paper ? styles.paper : styles.lines} ${className ?? ""}`}
      aria-hidden="true"
      preserveAspectRatio={`xMidYMid ${fit}`}
    >
      <defs>
        <pattern id={`g${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" className={styles.grid} />
        </pattern>
        <marker id={`a${uid}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 1L9 5L0 9Z" className={styles.arrowHead} />
        </marker>
      </defs>

      {paper && (
        <>
          <rect width="300" height="400" className={styles.bg} />
          <rect width="300" height="400" fill={`url(#g${uid})`} />
          <text x="16" y="26" className={styles.head}>
            D&amp;S · LEKALO
          </text>
          {caption && (
            <text x="284" y="26" textAnchor="end" className={styles.head}>
              {caption}
            </text>
          )}
          <path d="M16 34H284" className={styles.rule} />
        </>
      )}

      {pieces.map((pc, i) => {
        const { s, sc } = pc;
        const fs = 8.5 / sc;
        const label = `${tr(LABELS[pc.k][li])}${pc.n > 1 ? ` ×${pc.n}` : ""}`;
        const gx = s.w * 0.5;
        const tall = s.h * sc > 70;
        const small = s.w * sc < 64; // yozuv sig'masa — bo'lak ostiga
        return (
          <g key={i} transform={`translate(${pc.x} ${pc.y}) scale(${sc})`} style={{ ["--i" as string]: i }}>
            {paper && <path d={s.d} className={styles.seam} vectorEffect="non-scaling-stroke" />}
            <path d={s.d} className={styles.cut} vectorEffect={paper ? "non-scaling-stroke" : undefined} pathLength={paper ? undefined : 1} />
            {s.fold && (
              <path
                d={`M0 ${s.fold[0]}V${s.fold[1]}`}
                className={styles.fold}
                vectorEffect="non-scaling-stroke"
              />
            )}
            {tall ? (
              <>
                <path
                  d={`M${gx} ${s.h * 0.2}V${s.h * 0.8}`}
                  className={styles.grain}
                  vectorEffect="non-scaling-stroke"
                  markerStart={`url(#a${uid})`}
                  markerEnd={`url(#a${uid})`}
                />
                {paper && (
                  <text
                    x={gx - 5 / sc}
                    y={s.h * 0.5}
                    fontSize={fs}
                    textAnchor="middle"
                    transform={`rotate(-90 ${gx - 5 / sc} ${s.h * 0.5})`}
                    className={styles.label}
                  >
                    {label}
                  </text>
                )}
                {paper && s.fold && (
                  <text
                    x={4 / sc + fs * 0.4}
                    y={(s.fold[0] + s.fold[1]) / 2}
                    fontSize={fs * 0.85}
                    textAnchor="middle"
                    transform={`rotate(-90 ${4 / sc + fs * 0.4} ${(s.fold[0] + s.fold[1]) / 2})`}
                    className={styles.foldText}
                  >
                    {tr(FOLD[li])}
                  </text>
                )}
              </>
            ) : (
              paper && (
                <text
                  x={s.w / 2}
                  y={small ? s.h + fs * 1.5 : s.h / 2 + fs * 0.35}
                  fontSize={fs}
                  textAnchor="middle"
                  className={styles.label}
                >
                  {label}
                </text>
              )
            )}
          </g>
        );
      })}

      {paper && (
        <g className={styles.scale}>
          <path d="M224 390H284M224 386V394M254 388V392M284 386V394" />
          <text x="216" y="393" textAnchor="end">
            10 sm
          </text>
        </g>
      )}
    </svg>
  );
}
