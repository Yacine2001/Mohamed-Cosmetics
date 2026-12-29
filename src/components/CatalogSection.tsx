import { useMemo, useState } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { discountPercent, pick } from "../lib/utils";
import { closestShade } from "../lib/color";
import { ProductCard } from "./ProductCard";
import { ShadeFilterBar } from "./ShadeFilterBar";
import { EmptyState, SectionHeading } from "./ui";
import { Icon } from "./Icons";

type Props = {
  categoryId: string;
  shadeHex: string | null;
  onShadeChange: (hex: string | null) => void;
};

type SortKey = "featured" | "priceAsc" | "priceDesc" | "discount";

export const CatalogSection = ({ categoryId, shadeHex, onShadeChange }: Props) => {
  const { products, categories, lang } = useStore();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("featured");

  const byCategory = useMemo(
    () => (categoryId === "all" ? products : products.filter((p) => p.categoryId === categoryId)),
    [products, categoryId],
  );

  const visible = useMemo(() => {
    let list = byCategory;
    if (shadeHex) {
      list = list.filter((product) => closestShade(product, shadeHex) !== null);
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((product) => {
        const category = categories.find((c) => c.id === product.categoryId);
        return (
          product.name.fr.toLowerCase().includes(q) ||
          product.name.ar.includes(q) ||
          product.description.fr.toLowerCase().includes(q) ||
          (category ? category.name.fr.toLowerCase().includes(q) || category.name.ar.includes(q) : false)
        );
      });
    }
    const sorted = [...list];
    switch (sort) {
      case "priceAsc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "discount":
        sorted.sort(
          (a, b) => (discountPercent(b.price, b.oldPrice) ?? 0) - (discountPercent(a.price, a.oldPrice) ?? 0),
        );
        break;
      default:
        sorted.sort((a, b) => {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return a.createdAt < b.createdAt ? 1 : -1;
        });
    }
    return sorted;
  }, [byCategory, shadeHex, query, sort, categories]);

  const activeCategory = categories.find((c) => c.id === categoryId);

  return (
    <section id="catalogue" className="container-mc scroll-mt-24 py-9 sm:py-12">
      <SectionHeading
        eyebrow={activeCategory ? pick(activeCategory.name, lang) : dict["nav.boutique"][lang]}
        title={dict["section.catalog"][lang]}
        subtitle={dict["section.catalog_sub"][lang]}
        action={
          <div className="flex items-center gap-2">
            <div className="relative">
              <Icon
                name="search"
                size={16}
                className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-ink-soft"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={dict["search.placeholder"][lang]}
                aria-label={dict["search.placeholder"][lang]}
                className="field w-44 rounded-full py-2 ps-9 pe-3 text-xs sm:w-60"
              />
            </div>
            <label className="relative inline-flex items-center">
              <span className="sr-only">{dict["sort.label"][lang]}</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
                className="field w-auto appearance-none rounded-full py-2 ps-3 pe-8 text-xs font-semibold"
              >
                <option value="featured">{dict["sort.featured"][lang]}</option>
                <option value="priceAsc">{dict["sort.priceAsc"][lang]}</option>
                <option value="priceDesc">{dict["sort.priceDesc"][lang]}</option>
                <option value="discount">{dict["sort.discount"][lang]}</option>
              </select>
              <Icon name="chevronDown" size={14} className="pointer-events-none absolute end-2.5 text-ink-soft" />
            </label>
          </div>
        }
      />

      <div className="mb-5">
        <ShadeFilterBar products={products} value={shadeHex} onChange={onShadeChange} />
      </div>

      <div className="mb-4 flex items-center justify-between text-xs text-ink-soft">
        <p>
          <span dir="ltr" className="price-ltr font-semibold text-ink">
            {visible.length}
          </span>{" "}
          {dict["filter.results"][lang]}
        </p>
        {shadeHex || query ? (
          <button
            type="button"
            onClick={() => {
              onShadeChange(null);
              setQuery("");
            }}
            className="font-semibold text-plum hover:underline"
          >
            {dict["filter.reset"][lang]}
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon="search"
          title={dict["filter.no_results"][lang]}
          text={dict["filter.shades_sub"][lang]}
          action={
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                onShadeChange(null);
                setQuery("");
              }}
            >
              {dict["filter.reset"][lang]}
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((product) => {
            const forced = shadeHex ? closestShade(product, shadeHex) : null;
            return (
              <ProductCard
                key={product.id}
                product={product}
                forcedShadeId={forced?.id ?? null}
                categoryLabel={pick(categories.find((c) => c.id === product.categoryId)?.name ?? { fr: "", ar: "" }, lang)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
