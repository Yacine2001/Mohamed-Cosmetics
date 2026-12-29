import type { Product } from "../types";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { buildShadeFacets, colorDistance } from "../lib/color";

type Props = {
  products: Product[];
  value: string | null;
  onChange: (hex: string | null) => void;
};

export const ShadeFilterBar = ({ products, value, onChange }: Props) => {
  const { lang } = useStore();
  const facets = buildShadeFacets(products);
  const active = value ? facets.find((f) => colorDistance(f.hex, value) < 14) ?? null : null;

  return (
    <div className="surface rounded-[22px] px-3 py-3 sm:px-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="grid size-6 place-items-center rounded-full text-white"
            style={{ backgroundImage: "linear-gradient(120deg,#7E1F86,#D95FA2)" }}
          >
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" />
            </svg>
          </span>
          <p className="text-xs font-bold text-ink sm:text-sm">{dict["filter.shades"][lang]}</p>
        </div>
        {value ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-[11px] font-semibold text-plum underline-offset-2 hover:underline"
          >
            {dict["filter.reset"][lang]}
          </button>
        ) : null}
      </div>

      <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-pressed={!value}
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
            !value
              ? "border-plum bg-plum text-white"
              : "border-nude/50 bg-white text-ink-soft hover:border-plum/40 hover:text-plum"
          }`}
        >
          {dict["common.all"][lang]}
        </button>
        {facets.map((facet) => {
          const isActive = active ? colorDistance(active.hex, facet.hex) < 14 : false;
          return (
            <button
              key={facet.hex}
              type="button"
              onClick={() => onChange(facet.hex)}
              aria-pressed={isActive}
              aria-label={pick(facet.label, lang)}
              title={pick(facet.label, lang)}
              className={`relative grid size-8 shrink-0 place-items-center rounded-full transition-transform duration-200 hover:scale-110 ${
                isActive ? "ring-2 ring-plum ring-offset-2 ring-offset-white" : "ring-1 ring-black/10"
              }`}
              style={{ backgroundColor: facet.hex }}
            >
              {isActive ? (
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="#fff" strokeWidth="3">
                  <path d="m5 12.5 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-[11px] text-ink-soft">
        {active ? (
          <>
            <span className="font-semibold text-plum">{pick(active.label, lang)}</span>
            {" — "}
            <span dir="ltr" className="price-ltr font-semibold">
              {active.count}
            </span>{" "}
            {dict["filter.results"][lang]}
          </>
        ) : (
          dict["filter.shades_sub"][lang]
        )}
      </p>
    </div>
  );
};
