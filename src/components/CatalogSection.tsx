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
  const { products, categories, lang, search, setSearch } = useStore();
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
    if (search.trim()) {
      const q = search.trim().toLowerCase();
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
  }, [byCategory, shadeHex, search, sort, categories]);

  const activeCategory = categories.find((c) => c.id === categoryId);

  return (
    <section id="catalogue" className="container-mc scroll-mt-32 py-7 sm:py-10">
      <SectionHeading
        eyebrow={activeCategory ? pick(activeCategory.name, lang) : dict["nav.boutique"][lang]}
        title={dict["section.catalog"][lang]}
        subtitle={dict["section.catalog_sub"][lang]}
        action={
          <div className="flex items-center gap-2">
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

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
        <p className="flex flex-wrap items-center gap-1.5">
          <span dir="ltr" className="price-ltr font-semibold text-ink">
            {visible.length}
          </span>{" "}
          {dict["filter.results"][lang]}
          {search.trim() ? (
            <span className="inline-flex max-w-[62vw] items-center gap-1 rounded-full bg-blush px-2 py-0.5 font-semibold text-plum">
              <Icon name="search" size={11} />
              <span className="truncate">“{search.trim()}”</span>
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label={dict["common.close"][lang]}
                className="ms-0.5 grid size-4 place-items-center rounded-full bg-white/70 text-plum"
              >
                <Icon name="x" size={10} strokeWidth={3} />
              </button>
            </span>
          ) : null}
        </p>
        {shadeHex || search.trim() ? (
          <button
            type="button"
            onClick={() => {
              onShadeChange(null);
              setSearch("");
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
                setSearch("");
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
