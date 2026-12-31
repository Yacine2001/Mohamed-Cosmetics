import type { Product } from "../types";
import { useStore } from "../store";
import { dict } from "../i18n";
import { ProductCard } from "./ProductCard";
import { Icon } from "./Icons";

type Props = {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  products: Product[];
  tone?: "plain" | "band";
};

export const ProductRail = ({ id, eyebrow, title, subtitle, products, tone = "plain" }: Props) => {
  const { lang } = useStore();
  if (products.length === 0) return null;

  return (
    <section
      id={id}
      className={`scroll-mt-32 py-8 sm:py-11 ${tone === "band" ? "border-y border-nude/25 bg-white" : ""}`}
    >
      <div className="container-mc">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {eyebrow ? <span className="eyebrow mb-1">{eyebrow}</span> : null}
            <h2 className="heading text-xl text-ink sm:text-[1.65rem]">{title}</h2>
            {subtitle ? <p className="mt-1 text-[12px] text-ink-soft">{subtitle}</p> : null}
          </div>
          <a
            href="#catalogue"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-plum/25 bg-white px-3.5 py-2 text-[11px] font-bold text-plum transition hover:bg-blush"
          >
            {dict["section.viewAll"][lang]}
            <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
          </a>
        </div>

        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:gap-5">
          {products.map((product) => (
            <div key={product.id} className="w-[44%] shrink-0 snap-start sm:w-[29%] lg:w-[23.2%]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
