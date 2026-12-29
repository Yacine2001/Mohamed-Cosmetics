import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";

type Props = {
  value: string;
  onChange: (id: string) => void;
};

export const CategoryRail = ({ value, onChange }: Props) => {
  const { categories, products, lang } = useStore();
  const countFor = (id: string) => products.filter((p) => p.categoryId === id).length;

  return (
    <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <button
        type="button"
        onClick={() => onChange("all")}
        aria-pressed={value === "all"}
        className={`group flex w-[104px] shrink-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition ${
          value === "all"
            ? "border-plum/40 bg-white shadow-[0_16px_30px_-24px_rgba(126,31,134,0.9)]"
            : "border-transparent bg-white/60 hover:bg-white"
        }`}
      >
        <span
          className="grid size-11 place-items-center rounded-full text-lg text-white shadow-inner"
          style={{ backgroundImage: "linear-gradient(135deg,#7E1F86,#D95FA2)" }}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-[11px] font-semibold text-ink">{dict["common.all"][lang]}</span>
        <span dir="ltr" className="price-ltr text-[10px] text-ink-soft">
          {products.length} {dict["section.products_count"][lang]}
        </span>
      </button>

      {categories.map((category) => {
        const active = value === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(category.id)}
            aria-pressed={active}
            className={`group flex w-[104px] shrink-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition ${
              active
                ? "border-plum/40 bg-white shadow-[0_16px_30px_-24px_rgba(126,31,134,0.9)]"
                : "border-transparent bg-white/60 hover:bg-white"
            }`}
          >
            <span
              className={`grid size-11 place-items-center rounded-full text-lg transition ${
                active ? "text-white shadow-inner" : "bg-blush text-plum group-hover:bg-nude/40"
              }`}
              style={active ? { backgroundImage: "linear-gradient(135deg,#7E1F86,#D95FA2)" } : undefined}
            >
              {category.icon || "✨"}
            </span>
            <span className={`line-clamp-2 text-center text-[11px] leading-tight font-semibold ${active ? "text-plum" : "text-ink"}`}>
              {pick(category.name, lang)}
            </span>
            <span dir="ltr" className="price-ltr text-[10px] text-ink-soft">
              {countFor(category.id)} {dict["section.products_count"][lang]}
            </span>
          </button>
        );
      })}
    </div>
  );
};
