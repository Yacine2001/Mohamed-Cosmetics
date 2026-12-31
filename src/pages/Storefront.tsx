import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { discountPercent } from "../lib/utils";
import { Hero } from "../components/Hero";
import { CategoryRail } from "../components/CategoryRail";
import { CatalogSection } from "../components/CatalogSection";
import { ProductRail } from "../components/ProductRail";
import { DeliveryBand, ReviewsSection, TrustBar, WhySection } from "../components/AboutSections";
import { Icon } from "../components/Icons";

export const Storefront = () => {
  const { categories, products, lang } = useStore();
  const [categoryId, setCategoryId] = useState<string>("all");
  const [shadeHex, setShadeHex] = useState<string | null>(null);
  const location = useLocation();
  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const [path, query] = hash.split("?");
      if (path !== "catalogue") return;
      const params = new URLSearchParams(query ?? "");
      const cat = params.get("cat");
      if (cat && categoriesRef.current.some((c) => c.id === cat)) setCategoryId(cat);
      window.setTimeout(() => {
        document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const promotions = products
    .filter((product) => discountPercent(product.price, product.oldPrice) !== null)
    .sort(
      (a, b) =>
        (discountPercent(b.price, b.oldPrice) ?? 0) - (discountPercent(a.price, a.oldPrice) ?? 0),
    )
    .slice(0, 8);

  const newest = [...products]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 8);

  return (
    <>
      <Hero />
      <TrustBar />

      {/* Category strip */}
      <section id="univers" className="container-mc scroll-mt-32 pt-8 sm:pt-11">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="eyebrow mb-1.5">{dict["section.categories_title"][lang]}</span>
            <h2 className="heading text-xl text-ink sm:text-[1.65rem]">
              {dict["section.categories_desc"][lang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setCategoryId("all");
              document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-plum/25 bg-white px-3.5 py-2 text-[11px] font-bold text-plum transition hover:bg-blush"
          >
            {dict["nav.boutique"][lang]}
            <Icon name="arrowRight" size={14} className="rtl:rotate-180" />
          </button>
        </div>
        <CategoryRail
          value={categoryId}
          onChange={(id) => {
            setCategoryId(id);
            document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </section>

      <CatalogSection categoryId={categoryId} shadeHex={shadeHex} onShadeChange={setShadeHex} />

      <ProductRail
        id="promotions"
        eyebrow="Promotions"
        title={dict["section.promotions_title"][lang]}
        subtitle={dict["section.promotions_desc"][lang]}
        products={promotions}
        tone="band"
      />

      <ProductRail
        id="nouveautes"
        eyebrow="New in"
        title={dict["section.new_title"][lang]}
        subtitle={dict["section.new_desc"][lang]}
        products={newest}
      />

      <DeliveryBand />
      <WhySection />
      <ReviewsSection />
    </>
  );
};
