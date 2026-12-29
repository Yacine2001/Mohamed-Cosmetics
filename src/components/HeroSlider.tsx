import { useEffect, useRef, useState } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { Icon } from "./Icons";

const themeBackdrop = (theme: "plum" | "rose" | "nude") =>
  ({
    plum: "linear-gradient(115deg,#2C0632 0%,#5D1264 46%,#8E2478 100%)",
    rose: "linear-gradient(115deg,#360524 0%,#7E1F50 46%,#C0357C 100%)",
    nude: "linear-gradient(115deg,#2A1917 0%,#6A403A 46%,#A97164 100%)",
  })[theme];

const mobileOverlay = (theme: "plum" | "rose" | "nude") => {
  const tints = {
    plum: ["rgba(38,5,42,0.95)", "rgba(62,10,66,0.7)", "rgba(62,10,66,0.15)"],
    rose: ["rgba(58,7,40,0.94)", "rgba(126,31,88,0.62)", "rgba(126,31,88,0.12)"],
    nude: ["rgba(46,26,24,0.93)", "rgba(106,64,58,0.58)", "rgba(106,64,58,0.1)"],
  }[theme];
  return `linear-gradient(100deg, ${tints[0]} 0%, ${tints[1]} 48%, ${tints[2]} 82%), linear-gradient(to top, rgba(20,4,24,0.6) 0%, rgba(20,4,24,0) 55%)`;
};

export const HeroSlider = () => {
  const { banners, lang } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const total = banners.length;

  useEffect(() => {
    if (total < 2 || paused) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % total), 6500);
    return () => window.clearInterval(timer);
  }, [total, paused]);

  useEffect(() => {
    if (index > total - 1) setIndex(0);
  }, [total, index]);

  if (!total) return null;

  const go = (next: number) => setIndex(((next % total) + total) % total);
  const slide = banners[index];

  return (
    <section className="mt-3 sm:mt-5" aria-roledescription="carousel" aria-label="Bannières">
      <div className="container-mc">
        <div
          className="relative h-[530px] overflow-hidden rounded-[26px] bg-plum-deep shadow-[0_30px_70px_-40px_rgba(60,10,66,0.8)] sm:h-[500px] sm:rounded-[32px] lg:h-[540px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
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
          {banners.map((banner, i) => {
            const active = i === index;
            return (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-[900ms] ease-out ${
                  active ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
                aria-hidden={!active}
              >
                {/* mobile / tablet: full-bleed photograph */}
                <div className="absolute inset-0 lg:hidden">
                  <img
                    src={banner.image}
                    alt=""
                    className={`h-full w-full object-cover object-center transition-transform duration-[7000ms] ease-out ${
                      active ? "scale-100" : "scale-105"
                    }`}
                  />
                  <div className="absolute inset-0" style={{ background: mobileOverlay(banner.theme) }} />
                </div>

                {/* desktop: editorial split with the product fully visible */}
                <div className="absolute inset-0 hidden lg:block" style={{ background: themeBackdrop(banner.theme) }}>
                  <div
                    className="pointer-events-none absolute -top-24 start-1/3 size-[26rem] rounded-full opacity-30 blur-3xl"
                    style={{ background: "radial-gradient(circle,#F3BCD8,transparent 70%)" }}
                  />
                </div>
                <div className="absolute inset-y-0 end-0 hidden w-[46%] items-center justify-center pe-10 lg:flex">
                  <div className="relative h-[84%] overflow-hidden rounded-[30px] bg-blush shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)] ring-1 ring-white/25">
                    <div className="aspect-[4/5] h-full">
                      <img
                        src={banner.image}
                        alt=""
                        className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${
                          active ? "scale-100" : "scale-105"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <div
            className="pointer-events-none absolute -top-16 -end-16 size-64 rounded-full opacity-40 blur-3xl"
            style={{ background: "radial-gradient(circle,#D95FA2,transparent 70%)" }}
          />

          <div className="relative z-10 flex h-full flex-col justify-end p-6 text-white sm:p-9 lg:p-12">
            <div key={`${slide.id}-${lang}`} className="max-w-[34rem] animate-fade-up">
              <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] uppercase backdrop-blur">
                <Icon name="sparkles" size={13} />
                {pick(slide.eyebrow, lang)}
              </span>
              <h1 className="heading text-balance text-[1.9rem] leading-[1.12] font-semibold sm:text-[2.6rem] lg:text-[3.1rem]">
                {pick(slide.title, lang)}
              </h1>
              <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/85 sm:text-[15px]">
                {pick(slide.subtitle, lang)}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <a href={slide.link} className="btn bg-white text-plum shadow-lg hover:bg-blush">
                  {pick(slide.cta, lang)}
                  <Icon name="arrowRight" size={16} className="rtl:rotate-180" />
                </a>
                <a
                  href="#catalogue"
                  className="btn border border-white/35 bg-white/5 text-white backdrop-blur hover:bg-white/15"
                >
                  <Icon name="bag" size={16} />
                  {dict["hero.cta2"][lang]}
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-white/80">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="truck" size={14} /> {dict["trust.cod"][lang]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="shield" size={14} /> {dict["trust.authentic"][lang]}
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {banners.map((banner, i) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`${i + 1}`}
                    aria-current={i === index}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      i === index ? "w-8 bg-white" : "w-3 bg-white/45 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <span className="hidden text-[11px] font-semibold tracking-widest text-white/70 sm:block">
                <span dir="ltr" className="price-ltr">
                  {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                </span>
              </span>
            </div>
          </div>

          {total > 1 ? (
            <>
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label={dict["hero.prev"][lang]}
                className="absolute top-1/2 start-3 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:grid"
              >
                <Icon name="chevronLeft" size={18} className="rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label={dict["hero.next"][lang]}
                className="absolute top-1/2 end-3 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur transition hover:bg-white/30 sm:grid"
              >
                <Icon name="chevronRight" size={18} className="rtl:rotate-180" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
};
