import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { Icon } from "./Icons";

type Props = {
  value: string;
  onChange: (id: string) => void;
};

export const CategoryRail = ({ value, onChange }: Props) => {
  const { categories, products, lang } = useStore();

  const productsOf = (id: string) => products.filter((product) => product.categoryId === id);
  const imageFor = (id: string) => {
    const first = productsOf(id)[0];
    return first?.shades[0]?.image || first?.images[0] || "";
  };

  return (
    <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:gap-3">
      <button
        type="button"
        onClick={() => onChange("all")}
        aria-pressed={value === "all"}
        className={`group flex w-[108px] shrink-0 flex-col overflow-hidden rounded-2xl border transition sm:w-[126px] lg:w-auto lg:flex-1 ${
          value === "all"
            ? "border-plum shadow-[0_18px_32px_-24px_rgba(126,31,134,0.95)]"
            : "border-nude/40 hover:border-plum/40"
        }`}
      >
        <span
          className="relative grid aspect-square w-full place-items-center text-white"
          style={{ backgroundImage: "linear-gradient(140deg,#5D1264,#A81E76 60%,#D95FA2)" }}
        >
          <span
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{ background: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.55), transparent 60%)" }}
          />
          <Icon name="sparkles" size={30} className="relative" />
        </span>
        <span className="flex flex-1 flex-col items-center bg-white px-2 py-2">
          <span className="text-[11.5px] font-bold text-ink">{dict["common.all"][lang]}</span>
          <span dir="ltr" className="price-ltr mt-0.5 text-[10px] text-ink-soft">
            {products.length} {dict["section.products_count"][lang]}
          </span>
        </span>
      </button>

      {categories.map((category) => {
        const active = value === category.id;
        const image = imageFor(category.id);
        const count = productsOf(category.id).length;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(category.id)}
            aria-pressed={active}
            className={`group flex w-[108px] shrink-0 flex-col overflow-hidden rounded-2xl border bg-white text-start transition sm:w-[126px] lg:w-auto lg:flex-1 ${
              active
                ? "border-plum shadow-[0_18px_32px_-24px_rgba(126,31,134,0.95)]"
                : "border-nude/40 hover:border-plum/40 hover:shadow-[0_14px_28px_-24px_rgba(126,31,134,0.8)]"
            }`}
          >
            <span className="relative grid aspect-square w-full place-items-center overflow-hidden bg-blush">
              {image ? (
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <span className="text-2xl">{category.icon || "✨"}</span>
              )}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#3C0A42]/55 via-transparent to-transparent" />
              <span className="absolute bottom-1.5 start-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[9.5px] font-bold text-plum backdrop-blur">
                {category.icon || "✨"}
              </span>
              {active ? (
                <span className="absolute top-1.5 end-1.5 grid size-5 place-items-center rounded-full bg-plum text-white">
                  <Icon name="check" size={11} strokeWidth={3} />
                </span>
              ) : null}
            </span>
            <span className="flex flex-1 flex-col items-center px-2 py-2">
              <span
                className={`line-clamp-1 text-[11.5px] font-bold transition ${
                  active ? "text-plum" : "text-ink group-hover:text-plum"
                }`}
              >
                {pick(category.name, lang)}
              </span>
              <span dir="ltr" className="price-ltr mt-0.5 text-[10px] text-ink-soft">
                {count} {dict[count === 1 ? "section.products_one" : "section.products_count"][lang]}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};
