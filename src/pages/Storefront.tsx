import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { HeroSlider } from "../components/HeroSlider";
import { CategoryRail } from "../components/CategoryRail";
import { CatalogSection } from "../components/CatalogSection";
import { StorySection, TrustStrip } from "../components/AboutSections";
import { Icon } from "../components/Icons";
import { SectionHeading } from "../components/ui";

export const Storefront = () => {
  const { categories, products, settings, lang } = useStore();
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

  return (
    <>
      <HeroSlider />
      <TrustStrip />

      <section id="univers" className="container-mc scroll-mt-24 py-9 sm:py-12">
        <SectionHeading
          eyebrow={dict["section.categories"][lang]}
          title={dict["section.categories"][lang]}
          subtitle={dict["section.categories_sub"][lang]}
          action={
            <div className="hidden items-center gap-2 rounded-full border border-nude/40 bg-white px-3.5 py-2 text-[11px] font-semibold text-ink-soft sm:flex">
              <Icon name="truck" size={15} className="text-plum" />
              {pick(settings.deliveryMessage, lang)}
            </div>
          }
        />
        <CategoryRail
          value={categoryId}
          onChange={(id) => {
            setCategoryId(id);
            document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      </section>

      <CatalogSection categoryId={categoryId} shadeHex={shadeHex} onShadeChange={setShadeHex} />

      <section className="container-mc">
        <div
          className="relative overflow-hidden rounded-[26px] px-6 py-8 text-white sm:px-10 sm:py-10"
          style={{ backgroundImage: "linear-gradient(110deg,#3C0A42 0%,#7E1F86 52%,#C0327F 100%)" }}
        >
          <div
            className="pointer-events-none absolute -top-20 end-0 size-72 rounded-full opacity-30 blur-3xl"
            style={{ background: "radial-gradient(circle,#F3BCD8,transparent 70%)" }}
          />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="max-w-xl">
              <span className="eyebrow text-rose-soft">58 wilayas</span>
              <h2 className="heading mt-2 text-2xl sm:text-[1.9rem]">
                {pick(settings.deliveryMessage, lang)}
              </h2>
              <p className="mt-2 text-[13px] text-white/80">
                {products.length} {dict["section.products_count"][lang]} · {dict["trust.cod_sub"][lang]} ·{" "}
                {dict["checkout.cod"][lang]}
              </p>
            </div>
            <a href="#catalogue" className="btn bg-white text-plum hover:bg-blush">
              {dict["hero.cta"][lang]}
              <Icon name="arrowRight" size={16} className="rtl:rotate-180" />
            </a>
          </div>
        </div>
      </section>

      <StorySection />
    </>
  );
};
