import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { catalogApi } from "@/api/catalog";
import { Spinner } from "@/components/Spinner/Spinner";
import { formatPatternPrice, formatPrice } from "@/utils/format";
import { mediaUrl } from "@/utils/media";
import { useDebouncedValue } from "@/utils/useDebouncedValue";
import styles from "./SearchBox.module.scss";

interface Props {
  autoFocus?: boolean;
  /** natija tanlanganda (masalan telefondagi qidiruv panelini yopish) */
  onDone?: () => void;
}

interface Suggestion {
  key: string;
  to: string;
  name: string;
  image: string | null;
  sub: string;
  price: string | null;
}

const MIN = 2;
const LIMIT = 4;

/** Jonli qidiruv: yozilganda bazadan 4 tadan kiyim va pattern taklif qiladi */
export function SearchBox({ autoFocus, onDone }: Props) {
  const navigate = useNavigate();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const q = useDebouncedValue(value.trim(), 300);
  const enabled = q.length >= MIN;

  const { data, isFetching } = useQuery({
    queryKey: ["catalog", "suggest", q],
    queryFn: async () => {
      const params = { q, sort: "popular" as const, limit: LIMIT, offset: 0 };
      const [clothes, patterns] = await Promise.all([
        catalogApi.listClothes(params),
        catalogApi.listPatterns(params),
      ]);
      return { clothes, patterns };
    },
    enabled,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const clothes: Suggestion[] =
    data?.clothes.items.map((c) => ({
      key: `c${c.id}`,
      to: `/clothes/${c.slug}`,
      name: c.name,
      image: c.main_thumb ?? c.main_image,
      sub: `Kiyim · ${c.gender.name}`,
      price: c.min_price ? formatPrice(c.min_price) : null,
    })) ?? [];
  const patterns: Suggestion[] =
    data?.patterns.items.map((p) => ({
      key: `p${p.id}`,
      to: `/patterns/${p.slug}`,
      name: p.name,
      image: p.preview_thumb ?? p.preview_image,
      sub: `Pattern · ${p.gender.name}`,
      price: formatPatternPrice(p.price),
    })) ?? [];

  // klaviatura uchun tekis ro'yxat: takliflar + "barcha natijalar" havolalari
  const allLinks = [
    ...clothes,
    ...patterns,
    { key: "all-clothes", to: `/clothes?q=${encodeURIComponent(q)}` },
    { key: "all-patterns", to: `/patterns?q=${encodeURIComponent(q)}` },
  ];

  const finish = (to: string) => {
    setOpen(false);
    setActive(-1);
    setValue("");
    navigate(to);
    onDone?.();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = value.trim();
    if (active >= 0 && open && enabled) return finish(allLinks[active].to);
    finish(text ? `/clothes?q=${encodeURIComponent(text)}` : "/clothes");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (!open || !enabled || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const n = allLinks.length;
    setActive((i) => (e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n));
  };

  const showPanel = open && enabled && data;
  const total = (data?.clothes.total ?? 0) + (data?.patterns.total ?? 0);
  const optionId = (i: number) => `${listId}-${i}`;

  const row = (s: Suggestion, i: number) => {
    return (
      <li key={s.key} role="presentation">
        <Link
          id={optionId(i)}
          to={s.to}
          role="option"
          aria-selected={active === i}
          className={active === i ? `${styles.item} ${styles.itemActive}` : styles.item}
          onMouseEnter={() => setActive(i)}
          onClick={(e) => {
            e.preventDefault();
            finish(s.to);
          }}
        >
          <span className={styles.thumb}>
            {s.image && <img src={mediaUrl(s.image)} alt="" loading="lazy" />}
          </span>
          <span className={styles.itemText}>
            <strong>{s.name}</strong>
            <span>{s.sub}</span>
          </span>
          {s.price && <span className={styles.itemPrice}>{s.price}</span>}
        </Link>
      </li>
    );
  };

  return (
    <form ref={rootRef} className={styles.box} role="search" onSubmit={submit}>
      <FiSearch className={styles.icon} aria-hidden="true" />
      <input
        type="search"
        value={value}
        placeholder="Kiyim yoki pattern qidirish…"
        aria-label="Qidirish"
        role="combobox"
        aria-expanded={Boolean(showPanel)}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={styles.input}
      />
      {isFetching && enabled ? (
        <span className={styles.end}>
          <Spinner size={15} />
        </span>
      ) : (
        value && (
          <button type="button" className={`${styles.end} ${styles.clear}`} onClick={() => setValue("")} aria-label="Tozalash">
            <FiX aria-hidden="true" />
          </button>
        )
      )}

      {showPanel && (
        <div className={styles.panel}>
          {total === 0 ? (
            <p className={styles.empty}>
              «{q}» bo'yicha hech narsa topilmadi
            </p>
          ) : (
            <ul id={listId} role="listbox" className={styles.list} aria-label="Takliflar">
              {clothes.length > 0 && <li className={styles.group} role="presentation">Kiyimlar</li>}
              {clothes.map((s, i) => row(s, i))}
              {patterns.length > 0 && <li className={styles.group} role="presentation">Patternlar</li>}
              {patterns.map((s, i) => row(s, clothes.length + i))}
            </ul>
          )}
          <div className={styles.footer}>
            {(["clothes", "patterns"] as const).map((kind, k) => {
              const i = clothes.length + patterns.length + k;
              const count = data[kind].total;
              return (
                <Link
                  key={kind}
                  id={optionId(i)}
                  to={allLinks[i].to}
                  className={active === i ? `${styles.all} ${styles.itemActive}` : styles.all}
                  onMouseEnter={() => setActive(i)}
                  onClick={(e) => {
                    e.preventDefault();
                    finish(allLinks[i].to);
                  }}
                >
                  {kind === "clothes" ? "Barcha kiyimlar" : "Barcha patternlar"} ({count})
                  <FiArrowRight aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </form>
  );
}
