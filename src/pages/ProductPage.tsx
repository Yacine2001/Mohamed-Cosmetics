import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { discountPercent, pick } from "../lib/utils";
import { Icon } from "../components/Icons";
import { DiscountPill, EmptyState, Price, QtyStepper, StockPill } from "../components/ui";
import { ProductCard } from "../components/ProductCard";

export const ProductPage = () => {
  const { id } = useParams();
  const {
    products,
    categories,
    lang,
    addToCart,
    setCartOpen,
    setCheckoutOpen,
    favorites,
    toggleFavorite,
    notify,
    settings,
  } = useStore();

  const product = products.find((p) => p.id === id);
  const [shadeId, setShadeId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setShadeId(product?.shades[0]?.id ?? null);
    setQty(1);
    setIndex(0);
  }, [id, product]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list: string[] = [];
    product.shades.forEach((s) => {
      if (s.image && !list.includes(s.image)) list.push(s.image);
    });
    product.images.forEach((image) => {
      if (image && !list.includes(image)) list.push(image);
    });
    return list;
  }, [product]);

  if (!product) {
    return (
      <div className="container-mc py-16">
        <EmptyState
          icon="search"
          title={dict["filter.no_results"][lang]}
          action={
            <Link to="/" className="btn btn-primary">
              {dict["cart.empty_cta"][lang]}
            </Link>
          }
        />
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const activeShade = product.shades.find((s) => s.id === shadeId) ?? product.shades[0];
  const discount = discountPercent(product.price, product.oldPrice);
  const soldOut = product.stock === "out";
  const isFavorite = favorites.includes(product.id);
  const related = products
    .filter((p) => p.id !== product.id && p.categoryId === product.categoryId)
    .slice(0, 4);
  const fallbackRelated = products.filter((p) => p.id !== product.id).slice(0, 4);

  const selectShade = (nextId: string) => {
    setShadeId(nextId);
    const shade = product.shades.find((s) => s.id === nextId);
    if (shade) {
      const target = gallery.indexOf(shade.image);
      if (target >= 0) setIndex(target);
    }
  };

  const add = () => {
    if (soldOut) return;
    addToCart(product.id, activeShade, qty);
    notify(`${dict["product.added"][lang]} · ${pick(product.name, lang)}`);
  };

  const buyNow = () => {
    if (soldOut) return;
    addToCart(product.id, activeShade, qty);
    setCheckoutOpen(true);
  };

  return (
    <div className="pb-24 lg:pb-0">
      <div className="container-mc pt-5">
        <nav className="flex items-center gap-1.5 text-[11px] text-ink-soft" aria-label="breadcrumb">
          <Link to="/" className="hover:text-plum">
            {dict["nav.boutique"][lang]}
          </Link>
          <Icon name="chevronRight" size={12} className="rtl:rotate-180" />
          {category ? (
            <>
              <span>{pick(category.name, lang)}</span>
              <Icon name="chevronRight" size={12} className="rtl:rotate-180" />
            </>
          ) : null}
          <span className="truncate font-semibold text-ink">{pick(product.name, lang)}</span>
        </nav>
      </div>

      <div className="container-mc grid gap-7 py-5 lg:grid-cols-2 lg:gap-12 lg:py-8">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-blush">
            <div
              dir="ltr"
              className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
              onScroll={(event) => {
                const el = event.currentTarget;
                const next = Math.round(Math.abs(el.scrollLeft) / Math.max(1, el.clientWidth));
                if (next !== index) setIndex(Math.min(gallery.length - 1, next));
              }}
            >
              {gallery.map((image, i) => (
                <div key={`${image}-${i}`} className="h-full w-full shrink-0 snap-center">
                  <img src={image} alt={pick(product.name, lang)} className="h-full w-full object-cover" draggable={false} />
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3">
              {discount ? <DiscountPill percent={discount} /> : <span />}
              <button
                type="button"
                onClick={() => {
                  const added = toggleFavorite(product.id);
                  notify(added ? dict["product.addedFav"][lang] : dict["product.removedFav"][lang]);
                }}
                aria-label={dict["fav.add"][lang]}
                className={`pointer-events-auto grid size-10 place-items-center rounded-full backdrop-blur transition ${
                  isFavorite ? "bg-plum text-white" : "bg-white/85 text-plum"
                }`}
              >
                <Icon name="heart" size={19} filled={isFavorite} />
              </button>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {gallery.map((image, i) => (
                <span
                  key={`${image}-pd-${i}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-white" : "w-1.5 bg-white/60"}`}
                />
              ))}
            </div>
          </div>

          {gallery.length > 1 ? (
            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((image, i) => (
                <button
                  key={`${image}-thumb`}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`image ${i + 1}`}
                  className={`size-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    i === index ? "border-plum" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-full bg-blush px-2.5 py-1 text-[10px] font-bold tracking-wide text-plum uppercase"
            >
              {category ? pick(category.name, lang) : ""}
            </Link>
            <StockPill
              stock={product.stock}
              labels={[dict["product.inStock"][lang], dict["product.lowStock"][lang], dict["product.outOfStock"][lang]]}
            />
          </div>

          <h1 className="heading mt-3 text-[1.6rem] leading-tight text-ink sm:text-[2.1rem]">
            {pick(product.name, lang)}
          </h1>

          <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
            <Price value={product.price} className="text-2xl font-extrabold text-plum sm:text-3xl" />
            {product.oldPrice && product.oldPrice > product.price ? (
              <>
                <Price value={product.oldPrice} className="text-sm text-ink-soft/70 line-through" />
                <span className="rounded-full bg-blush px-2 py-0.5 text-[10px] font-bold text-plum">
                  {dict["product.save"][lang]}{" "}
                  <Price value={product.oldPrice - product.price} className="font-bold" />
                </span>
              </>
            ) : null}
          </div>

          {product.shades.length > 0 ? (
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-bold text-ink">
                  {dict["product.shade"][lang]} :{" "}
                  <span className="font-semibold text-plum">{activeShade ? pick(activeShade.name, lang) : ""}</span>
                </p>
                <span dir="ltr" className="price-ltr text-[11px] text-ink-soft">
                  {product.shades.length} {dict["product.shades"][lang]}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.shades.map((shade) => {
                  const active = shade.id === activeShade?.id;
                  return (
                    <button
                      key={shade.id}
                      type="button"
                      onClick={() => selectShade(shade.id)}
                      aria-pressed={active}
                      className={`flex items-center gap-2 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? "border-plum bg-blush/70 text-plum shadow-sm"
                          : "border-nude/50 bg-white text-ink-soft hover:border-plum/40"
                      }`}
                    >
                      <span className="size-4 rounded-full ring-1 ring-black/10" style={{ background: shade.hex }} />
                      {pick(shade.name, lang)}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div>
              <p className="label mb-1">{dict["product.quantity"][lang]}</p>
              <QtyStepper value={qty} onChange={setQty} />
            </div>
            <div className="flex flex-1 flex-wrap gap-2 pt-5">
              <button type="button" onClick={add} disabled={soldOut} className="btn btn-primary flex-1 disabled:opacity-50">
                <Icon name="bag" size={17} />
                {dict["product.addToCart"][lang]}
              </button>
              <button
                type="button"
                onClick={() => {
                  add();
                  setCartOpen(true);
                }}
                disabled={soldOut}
                className="btn btn-outline"
                aria-label={dict["nav.cart"][lang]}
              >
                <Icon name="arrowRight" size={17} className="rtl:rotate-180" />
              </button>
            </div>
          </div>

          <button type="button" onClick={buyNow} disabled={soldOut} className="btn btn-primary mt-2.5 w-full disabled:opacity-50">
            <Icon name="truck" size={17} />
            {dict["product.buyNow"][lang]} — COD
          </button>

          <div className="mt-4 grid gap-2 rounded-2xl border border-nude/30 bg-white p-3.5">
            {[
              { icon: "truck" as const, text: pick(settings.deliveryMessage, lang) },
              { icon: "shield" as const, text: dict["checkout.cod"][lang] },
              { icon: "refresh" as const, text: `${dict["product.deliveryNote"][lang]}` },
            ].map((item) => (
              <div key={item.text} className="flex items-start gap-2 text-[11.5px] text-ink-soft">
                <Icon name={item.icon} size={15} className="mt-0.5 shrink-0 text-plum" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <h2 className="heading text-lg text-ink">{dict["product.description"][lang]}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{pick(product.description, lang)}</p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <a href={settings.instagram} target="_blank" rel="noreferrer" className="btn btn-outline text-xs">
              <Icon name="instagram" size={15} />
              Instagram
            </a>
            <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="btn btn-outline text-xs">
              <Icon name="phone" size={15} />
              {dict["trust.advice"][lang]}
            </a>
          </div>
        </div>
      </div>

      <section className="container-mc py-8">
        <h2 className="heading mb-4 text-xl text-ink">{dict["product.related"][lang]}</h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-4">
          {(related.length ? related : fallbackRelated).map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-[calc(4.15rem+env(safe-area-inset-bottom))] z-30 border-t border-nude/30 glass px-4 py-2.5 lg:hidden">
        <div className="mx-auto flex max-w-md items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] text-ink-soft">{activeShade ? pick(activeShade.name, lang) : ""}</p>
            <Price value={product.price * qty} className="text-base font-extrabold text-plum" />
          </div>
          <button type="button" onClick={add} disabled={soldOut} className="btn btn-primary px-5 py-2.5 text-xs disabled:opacity-50">
            <Icon name="bag" size={15} />
            {dict["product.addToCart"][lang]}
          </button>
        </div>
      </div>
    </div>
  );
};
