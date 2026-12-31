import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icons";

export const Hero = () => {
  const { banners, lang, settings } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const total = banners.length;
  const slide = banners[Math.min(index, Math.max(0, total - 1))];

  useEffect(() => {
    if (total < 2 || paused) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % total), 6200);
    return () => window.clearInterval(timer);
  }, [total, paused]);

  useEffect(() => {
    if (index > total - 1) setIndex(0);
  }, [total, index]);

  const go = (next: number) => setIndex(((next % total) + total) % total);

  if (!total || !slide) return null;

  return (
    <section id="accueil" className="relative scroll-mt-32 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 420px at 82% 18%, rgba(217,95,162,0.20), transparent 65%), radial-gradient(700px 380px at 8% 8%, rgba(126,31,134,0.10), transparent 62%), linear-gradient(180deg,#FDF7FA 0%,#FCF9FB 60%)",
        }}
      />
      <div className="container-mc relative grid items-center gap-8 py-7 sm:py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-14">
        {/* Left — brand block */}
        <div key={`${slide.id}-${lang}`} className="animate-fade-up">
          <span className="eyebrow">
            <Icon name="sparkles" size={13} />
            {dict["hero.badge"][lang]}
          </span>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="inline-flex items-center justify-center rounded-2xl bg-white/95 p-2.5 shadow-[0_14px_30px_-22px_rgba(60,10,66,0.7)] ring-1 ring-plum/10">
              <BrandMark className="h-16 w-auto sm:h-20" blend={false} />
            </span>
            <p className="heading text-[1.25rem] leading-none font-medium text-plum italic sm:text-[1.45rem]">
              {dict["hero.tagline"][lang]}
            </p>
          </div>

          <h1 className="heading mt-5 text-balance text-[2rem] leading-[1.08] font-semibold text-ink sm:text-[2.6rem] lg:text-[2.85rem]">
            {pick(slide.title, lang)}
          </h1>

          <p className="mt-3 max-w-lg text-[13px] leading-relaxed text-ink-soft sm:text-[14.5px]">
            {pick(slide.subtitle, lang) || dict["hero.desc"][lang]}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <a href="#catalogue" className="btn btn-primary shadow-lg">
              {dict["hero.cta"][lang]}
              <Icon name="arrowRight" size={16} className="rtl:rotate-180" />
            </a>
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              className="btn btn-outline"
            >
              <Icon name="phone" size={15} />
              {dict["top.help"][lang]}
            </a>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-plum/15 bg-white px-3 py-1.5 text-[10.5px] font-semibold text-plum shadow-sm">
              <Icon name="truck" size={13} />
              {dict["top.delivery"][lang]}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-plum/15 bg-white px-3 py-1.5 text-[10.5px] font-semibold text-plum shadow-sm">
              <Icon name="shield" size={13} />
              {dict["trust.secure"][lang]}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-plum/15 bg-white px-3 py-1.5 text-[10.5px] font-semibold text-plum shadow-sm">
              <Icon name="star" size={13} filled />
              {dict["reviews.eyebrow"][lang]} 4.9/5
            </span>
          </div>
        </div>

        {/* Right — editable banner slides */}
        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={(event) => {
            touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current;
            if (!start) return;
            const dx = event.changedTouches[0].clientX - start.x;
            const dy = event.changedTouches[0].clientY - start.y;
            touchStart.current = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
          }}
        >
          <div
            className="pointer-events-none absolute -inset-4 rounded-[40px] opacity-70 blur-2xl"
            style={{ background: "radial-gradient(circle at 60% 35%, rgba(217,95,162,0.35), transparent 65%)" }}
          />
          <div className="relative aspect-[6/5] w-full overflow-hidden rounded-[32px] bg-blush shadow-[0_30px_70px_-38px_rgba(60,10,66,0.75)] ring-1 ring-white sm:aspect-[5/4] lg:aspect-[4/5]">
            {banners.map((banner, i) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-[900ms] ease-out ${
                  i === index ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                aria-hidden={i !== index}
              >
                <img
                  src={banner.image}
                  alt=""
                  className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${
                    i === index ? "scale-100" : "scale-[1.06]"
                  }`}
                />
              </div>
            ))}

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2E0633]/70 via-transparent to-transparent" />

            <span className="absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold tracking-wide text-plum uppercase backdrop-blur">
              <Icon name="sparkles" size={12} />
              {pick(slide.eyebrow, lang)}
            </span>

            {total > 1 ? (
              <div className="absolute top-3 end-3 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-label={dict["reviews.prev"][lang]}
                  className="grid size-8 place-items-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur transition hover:bg-white/35"
                >
                  <Icon name="chevronLeft" size={15} className="rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-label={dict["reviews.next"][lang]}
                  className="grid size-8 place-items-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur transition hover:bg-white/35"
                >
                  <Icon name="chevronRight" size={15} className="rtl:rotate-180" />
                </button>
              </div>
            ) : null}

            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl bg-white/15 px-3 py-2 backdrop-blur-md">
              <a
                href={slide.link || "#catalogue"}
                className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-bold text-white"
              >
                <Icon name="tag" size={13} />
                <span className="truncate">{pick(slide.cta, lang)}</span>
              </a>
              <div className="flex shrink-0 items-center gap-1.5">
                {banners.map((banner, i) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`${i + 1}`}
                    aria-current={i === index}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      i === index ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="absolute -bottom-5 -start-3 hidden rounded-2xl border border-nude/40 bg-white px-3.5 py-2 shadow-lg sm:block">
            <p className="flex items-center gap-1.5 text-[10px] font-bold text-plum">
              <Icon name="truck" size={13} />
              58 {lang === "ar" ? "ولاية" : "wilayas"}
            </p>
            <p className="mt-0.5 text-[9.5px] text-ink-soft">Cash on Delivery</p>
          </div>
        </div>
      </div>
    </section>
  );
};
