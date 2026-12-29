import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Product } from "../types";
import { useStore } from "../store";
import { dict } from "../i18n";
import { discountPercent, pick } from "../lib/utils";
import { Icon } from "./Icons";
import { DiscountPill, Price } from "./ui";

type Props = {
  product: Product;
  forcedShadeId?: string | null;
  categoryLabel?: string;
};

export const ProductCard = ({ product, forcedShadeId, categoryLabel }: Props) => {
  const { lang, favorites, toggleFavorite, addToCart, notify } = useStore();
  const navigate = useNavigate();
  const scroller = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const [index, setIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const gallery = useMemo(() => {
    const list: string[] = [];
    product.shades.forEach((shade) => {
      if (shade.image && !list.includes(shade.image)) list.push(shade.image);
    });
    product.images.forEach((image) => {
      if (image && !list.includes(image)) list.push(image);
    });
    return list.length ? list : ["/images/products/palette-neutral.jpg"];
  }, [product]);

  const shadeForImage = (image: string) => product.shades.find((s) => s.image === image);
  const activeShade = shadeForImage(gallery[index]) ?? product.shades[0];

  const goTo = (next: number, smooth = true) => {
    const el = scroller.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(gallery.length - 1, next));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
    setIndex(clamped);
  };

  useEffect(() => {
    if (!forcedShadeId) return;
    const shade = product.shades.find((s) => s.id === forcedShadeId);
    if (!shade) return;
    const target = gallery.indexOf(shade.image);
    if (target >= 0) goTo(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedShadeId, product.id]);

  useEffect(() => {
    // reset when the product changes (card reuse)
    setIndex(0);
    scroller.current?.scrollTo({ left: 0 });
  }, [product.id]);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const next = Math.round(Math.abs(el.scrollLeft) / Math.max(1, el.clientWidth));
    if (next !== index) setIndex(Math.min(gallery.length - 1, next));
  };

  const discount = discountPercent(product.price, product.oldPrice);
  const isFavorite = favorites.includes(product.id);
  const soldOut = product.stock === "out";
  const title = pick(product.name, lang);

  const openProduct = () => navigate(`/produit/${product.id}`);

  const handleQuickAdd = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (soldOut) return;
    addToCart(product.id, activeShade ?? product.shades[0], 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1300);
    notify(`${dict["product.added"][lang]} · ${title}`);
  };

  const handleFavorite = (event: React.MouseEvent) => {
    event.stopPropagation();
    const added = toggleFavorite(product.id);
    notify(added ? dict["product.addedFav"][lang] : dict["product.removedFav"][lang]);
  };

  return (
    <article className="group flex flex-col">
      <div
        role="link"
        tabIndex={0}
        aria-label={title}
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          openProduct();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openProduct();
          }
        }}
        className="relative aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[22px] bg-blush outline-offset-4"
      >
        <div
          ref={scroller}
          dir="ltr"
          onScroll={onScroll}
          onPointerDown={(event) => {
            dragStart.current = { x: event.clientX, y: event.clientY };
            suppressClick.current = false;
          }}
          onPointerMove={(event) => {
            const start = dragStart.current;
            if (!start) return;
            if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) {
              suppressClick.current = true;
            }
          }}
          onPointerUp={() => {
            dragStart.current = null;
          }}
          onPointerCancel={() => {
            dragStart.current = null;
          }}
          className="no-scrollbar flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        >
          {gallery.map((image, i) => (
            <div key={`${image}-${i}`} className="relative h-full w-full shrink-0 snap-center">
              <img
                src={image}
                alt={`${title} — ${shadeForImage(image) ? pick(shadeForImage(image)!.name, lang) : ""}`}
                loading={i === 0 ? "eager" : "lazy"}
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-2.5">
          <div className="pointer-events-auto flex flex-col items-start gap-1.5">
            {discount ? <DiscountPill percent={discount} /> : null}
            {product.stock === "low" ? (
              <span className="rounded-full bg-white/85 px-2 py-1 text-[10px] font-semibold text-[#A5641A] backdrop-blur">
                {dict["product.lowStock"][lang]}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleFavorite}
            aria-label={dict["fav.add"][lang]}
            aria-pressed={isFavorite}
            className={`pointer-events-auto grid size-9 place-items-center rounded-full backdrop-blur transition ${
              isFavorite ? "bg-plum text-white shadow-lg" : "bg-white/85 text-plum hover:bg-white"
            }`}
          >
            <Icon name="heart" size={17} filled={isFavorite} className={isFavorite ? "heart-beat" : ""} />
          </button>
        </div>

        {gallery.length > 1 ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1">
            {gallery.map((image, i) => (
              <span
                key={`${image}-dot-${i}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-5 bg-white" : "w-1.5 bg-white/60"
                }`}
              />
            ))}
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={soldOut}
          aria-label={dict["product.addToCart"][lang]}
          className={`absolute bottom-2.5 end-2.5 grid size-10 place-items-center rounded-full shadow-lg backdrop-blur transition active:scale-90 ${
            justAdded ? "bg-plum text-white" : "bg-white/90 text-plum hover:bg-white"
          } ${soldOut ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <Icon name={justAdded ? "check" : "bag"} size={18} />
        </button>

        {soldOut ? (
          <div className="absolute inset-0 grid place-items-center bg-white/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-ink/80 px-3 py-1.5 text-[11px] font-semibold text-white">
              {dict["product.outOfStock"][lang]}
            </span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-3">
        {categoryLabel ? (
          <p className="text-[10px] font-semibold tracking-[0.12em] text-ink-soft/70 uppercase">
            {categoryLabel}
          </p>
        ) : null}
        <h3
          onClick={openProduct}
          className="mt-1 line-clamp-2 cursor-pointer text-[13.5px] leading-snug font-semibold text-ink transition group-hover:text-plum sm:text-sm"
        >
          {title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-soft">
          <span className="size-2 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: activeShade?.hex }} />
          <span className="truncate">{activeShade ? pick(activeShade.name, lang) : ""}</span>
          {product.shades.length > 1 ? (
            <span className="text-ink-soft/60">· {product.shades.length} {dict["product.shades"][lang]}</span>
          ) : null}
        </p>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <Price value={product.price} className="text-[15px] font-extrabold text-plum sm:text-base" />
          {product.oldPrice && product.oldPrice > product.price ? (
            <Price
              value={product.oldPrice}
              className="text-[11px] text-ink-soft/70 line-through decoration-ink-soft/40"
            />
          ) : null}
        </div>

        {product.shades.length > 1 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {product.shades.map((shade, shadeIndex) => {
              const target = Math.max(0, gallery.indexOf(shade.image));
              const active = activeShade?.id === shade.id;
              return (
                <button
                  key={shade.id}
                  type="button"
                  aria-label={pick(shade.name, lang)}
                  aria-pressed={active}
                  title={pick(shade.name, lang)}
                  onClick={(event) => {
                    event.stopPropagation();
                    goTo(target);
                  }}
                  onPointerDown={(event) => event.stopPropagation()}
                  className={`size-[18px] rounded-full transition-transform duration-200 hover:scale-110 ${
                    active ? "ring-2 ring-plum ring-offset-2 ring-offset-pearl" : "ring-1 ring-black/10"
                  }`}
                  style={{ backgroundColor: shade.hex, zIndex: shadeIndex }}
                />
              );
            })}
          </div>
        ) : null}
      </div>
    </article>
  );
};
