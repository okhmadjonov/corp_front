import styles from "./Doodle.module.scss";

/** Bo'sh holatlar uchun lekalo uslubidagi chizmalar (to'r qog'oz, tikuv chizig'i, qaychi) */
export type DoodleKind = "cart" | "heart" | "search" | "lost" | "done";

const BODICE = "M0 22 Q16 21 23 0 L62 10 Q54 37 69 48 L74 102 L0 102 Z";

function Scissors({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} className={styles.ink}>
      <circle cx="-7" cy="-9" r="6" />
      <circle cx="-7" cy="9" r="6" />
      <path d="M-2 -6 L20 6 M-2 6 L20 -6" />
    </g>
  );
}

export function Doodle({ kind }: { kind: DoodleKind }) {
  return (
    <svg viewBox="0 0 220 170" className={styles.svg} aria-hidden="true">
      <defs>
        <pattern id={`dg-${kind}`} width="14" height="14" patternUnits="userSpaceOnUse">
          <path d="M14 0H0V14" className={styles.grid} />
        </pattern>
      </defs>
      <rect x="20" y="14" width="180" height="142" rx="16" className={styles.paper} />
      <rect x="20" y="14" width="180" height="142" rx="16" fill={`url(#dg-${kind})`} />

      {kind === "cart" && (
        <g>
          <g transform="translate(80 22) rotate(-8)">
            <path d={BODICE} className={styles.piece} />
            <path d="M37 22V82" className={styles.grain} />
          </g>
          <path d="M60 70 H160 L150 146 H70 Z" className={styles.bag} />
          <path d="M88 70 V60 a22 22 0 0 1 44 0 V70" className={styles.ink} />
          <path d="M74 92 H146" className={styles.stitch} />
        </g>
      )}

      {kind === "heart" && (
        <g>
          <path
            d="M110 142 C60 110 52 82 62 64 C74 42 102 46 110 66 C118 46 146 42 158 64 C168 82 160 110 110 142 Z"
            className={styles.heart}
          />
          <path
            d="M110 132 C68 104 62 82 70 68 C80 52 102 56 110 74 C118 56 140 52 150 68 C158 82 152 104 110 132 Z"
            className={styles.stitch}
          />
          <path d="M150 40 L176 26" className={styles.ink} />
          <circle cx="176" cy="26" r="2.5" className={styles.ink} />
          <path d="M150 40 C140 52 160 60 146 72" className={styles.thread} />
        </g>
      )}

      {kind === "search" && (
        <g>
          <g transform="translate(58 38)">
            <path d={BODICE} className={styles.piece} />
          </g>
          <circle cx="128" cy="78" r="34" className={styles.lens} />
          <path d="M152 102 L178 128" className={styles.handle} />
          <path d="M112 64 q8 -8 18 -6" className={styles.shine} />
        </g>
      )}

      {kind === "lost" && (
        <g>
          <g transform="translate(52 40) rotate(-6)">
            <path d="M0 22 Q16 21 23 0 L40 4 L36 102 L0 102 Z" className={styles.piece} />
          </g>
          <g transform="translate(110 30) rotate(10)">
            <path d="M0 4 L22 10 Q14 37 29 48 L34 102 L-4 98 Z" className={styles.piece} />
          </g>
          <path d="M104 24 L96 150" className={styles.cut} />
          <Scissors x={104} y={22} r={100} />
          <text x="166" y="148" textAnchor="middle" className={styles.code}>
            404
          </text>
        </g>
      )}

      {kind === "done" && (
        <g>
          <g transform="translate(70 30)">
            <path d={BODICE} className={styles.piece} />
            <path d="M37 26V90" className={styles.grain} />
          </g>
          <circle cx="146" cy="110" r="26" className={styles.okCircle} />
          <path d="M134 110 L143 119 L159 101" className={styles.ok} />
        </g>
      )}
    </svg>
  );
}
