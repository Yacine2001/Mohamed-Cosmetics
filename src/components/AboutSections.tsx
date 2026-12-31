import { useRef } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { TESTIMONIALS } from "../data/testimonials";
import { Icon, type IconName } from "./Icons";
import { BrandMark } from "./BrandMark";
import { SectionHeading } from "./ui";

/* -------------------------------------------------------------------------- */
/*                                 Trust bar                                  */
/* -------------------------------------------------------------------------- */

export const TrustBar = () => {
  const { lang } = useStore();
  const items: Array<{ icon: IconName; title: string; sub: string }> = [
    { icon: "shield", title: dict["trust.original"][lang], sub: dict["trust.original_sub"][lang] },
    { icon: "truck", title: dict["trust.fast"][lang], sub: dict["trust.fast_sub"][lang] },
    { icon: "phone", title: dict["trust.service"][lang], sub: dict["trust.service_sub"][lang] },
    { icon: "check", title: dict["trust.secure"][lang], sub: dict["trust.secure_sub"][lang] },
  ];

  return (
    <section className="border-y border-nude/30 bg-white">
      <div className="container-mc grid grid-cols-2 gap-x-4 gap-y-4 py-5 lg:grid-cols-4 lg:gap-6">
        {items.map((item) => (
          <div key={item.title} className="flex items-center gap-2.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush text-plum">
              <Icon name={item.icon} size={18} strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12px] font-bold text-ink">{item.title}</p>
              <p className="truncate text-[10.5px] text-ink-soft">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Why choose us                                 */
/* -------------------------------------------------------------------------- */

export const WhySection = () => {
  const { settings, lang } = useStore();
  const bullets = [
    { title: dict["why.b1"][lang], sub: dict["why.b1_sub"][lang] },
    { title: dict["why.b2"][lang], sub: dict["why.b2_sub"][lang] },
    { title: dict["why.b3"][lang], sub: dict["why.b3_sub"][lang] },
  ];

  return (
    <section id="apropos" className="container-mc scroll-mt-32 py-10 sm:py-16">
      <div className="grid items-center gap-9 lg:grid-cols-2 lg:gap-14">
        <div className="relative order-2 lg:order-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[26px] bg-blush shadow-[0_24px_50px_-34px_rgba(60,10,66,0.8)]">
              <img src="/images/products/rouge-rosewood.jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-[26px] bg-blush shadow-[0_24px_50px_-34px_rgba(60,10,66,0.8)]">
              <img src="/images/products/brosse-plum.jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="absolute -bottom-5 start-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-nude/40 bg-white px-4 py-2.5 shadow-xl rtl:translate-x-1/2">
            <BrandMark className="h-7 w-auto" />
            <div>
              <p className="text-[10.5px] leading-none font-bold text-plum">{dict["why.badge"][lang]}</p>
              <p className="mt-1 text-[9.5px] text-ink-soft">CHG6+J93 · Oued Djer</p>
            </div>
          </div>

          <span className="absolute -top-3 end-4 hidden rounded-full bg-plum px-3 py-1.5 text-[10px] font-bold text-white shadow-lg sm:block">
            {pick(settings.hours, lang)}
          </span>
        </div>

        <div className="order-1 lg:order-2">
          <span className="eyebrow mb-2">{dict["why.eyebrow"][lang]}</span>
          <h2 className="heading text-2xl leading-tight text-ink sm:text-[2.1rem]">
            {dict["why.title"][lang]}
          </h2>
          <p className="mt-3 text-[13px] leading-relaxed text-ink-soft sm:text-sm">
            {dict["why.text"][lang]}
          </p>

          <ul className="mt-5 space-y-3">
            {bullets.map((bullet) => (
              <li key={bullet.title} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-plum text-white">
                  <Icon name="check" size={13} strokeWidth={3} />
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-ink">{bullet.title}</p>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-soft">{bullet.sub}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href="#catalogue" className="btn btn-primary">
              {dict["hero.cta"][lang]}
              <Icon name="arrowRight" size={15} className="rtl:rotate-180" />
            </a>
            <a href={settings.maps} target="_blank" rel="noreferrer" className="btn btn-outline">
              <Icon name="mapPin" size={15} />
              {dict["why.visit"][lang]}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Reviews                                   */
/* -------------------------------------------------------------------------- */

const Stars = ({ rating }: { rating: number }) => (
  <span className="inline-flex items-center gap-0.5 text-[#E2A32B]" aria-label={`${rating}/5`}>
    {Array.from({ length: 5 }).map((_, index) => (
      <Icon key={index} name="star" size={13} filled={index < rating} strokeWidth={1.4} />
    ))}
  </span>
);

export const ReviewsSection = () => {
  const { lang } = useStore();
  const scroller = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-review-card]");
    const amount = (card?.offsetWidth ?? 320) + 12;
    const isRtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: amount * direction * (isRtl ? -1 : 1), behavior: "smooth" });
  };

  return (
    <section id="avis" className="scroll-mt-32 bg-[#FBF3F7] py-10 sm:py-16">
      <div className="container-mc">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <span className="eyebrow mb-1">{dict["reviews.eyebrow"][lang]}</span>
            <h2 className="heading text-2xl text-ink sm:text-[2rem]">{dict["reviews.title"][lang]}</h2>
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-ink-soft">
              <Stars rating={5} />
              <span>4.9/5 · {dict["reviews.sub"][lang]}</span>
            </p>
          </div>
          <div className="hidden shrink-0 gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label={dict["reviews.prev"][lang]}
              className="grid size-10 place-items-center rounded-full border border-nude/50 bg-white text-plum transition hover:bg-blush"
            >
              <Icon name="chevronLeft" size={16} className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label={dict["reviews.next"][lang]}
              className="grid size-10 place-items-center rounded-full border border-nude/50 bg-white text-plum transition hover:bg-blush"
            >
              <Icon name="chevronRight" size={16} className="rtl:rotate-180" />
            </button>
          </div>
        </div>

        <div
          ref={scroller}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
        >
          {TESTIMONIALS.map((review) => (
            <article
              key={review.id}
              data-review-card
              className="w-[84%] shrink-0 snap-start rounded-3xl border border-nude/35 bg-white p-5 shadow-[0_18px_40px_-34px_rgba(60,10,66,0.65)] sm:w-[46%] lg:w-[31.6%]"
            >
              <div className="flex items-center justify-between">
                <Stars rating={review.rating} />
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F6EF] px-2 py-0.5 text-[9.5px] font-bold text-[#1F7A52]">
                  <Icon name="check" size={10} strokeWidth={3} />
                  {dict["reviews.verified"][lang]}
                </span>
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-ink-soft">“{pick(review.text, lang)}”</p>
              <div className="mt-4 flex items-center gap-2.5 border-t border-nude/25 pt-3">
                <span
                  className="grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundImage: "linear-gradient(135deg,#7E1F86,#D95FA2)" }}
                >
                  {pick(review.name, lang).slice(0, 2)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11.5px] font-bold text-ink">{pick(review.name, lang)}</p>
                  <p className="truncate text-[10px] text-ink-soft">
                    {pick(review.wilaya, lang)} · {pick(review.product, lang)}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Delivery band                                 */
/* -------------------------------------------------------------------------- */

export const DeliveryBand = () => {
  const { settings, lang, products } = useStore();
  return (
    <section className="container-mc py-8 sm:py-10">
      <div
        className="relative overflow-hidden rounded-[26px] px-6 py-7 text-white sm:px-10 sm:py-9"
        style={{ backgroundImage: "linear-gradient(110deg,#3C0A42 0%,#7E1F86 52%,#C0327F 100%)" }}
      >
        <div
          className="pointer-events-none absolute -top-20 end-0 size-72 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle,#F3BCD8,transparent 70%)" }}
        />
        <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur">
              <Icon name="truck" size={21} />
            </span>
            <div className="max-w-xl">
              <span className="eyebrow text-rose-soft">58 wilayas</span>
              <h2 className="heading mt-1.5 text-xl sm:text-[1.7rem]">
                {pick(settings.deliveryMessage, lang)}
              </h2>
              <p className="mt-1.5 text-[12px] text-white/80">
                {products.length} {dict["section.products_count"][lang]} · {dict["trust.secure_sub"][lang]} ·{" "}
                {dict["checkout.cod"][lang]}
              </p>
            </div>
          </div>
          <a href="#catalogue" className="btn shrink-0 bg-white text-plum hover:bg-blush">
            {dict["hero.cta"][lang]}
            <Icon name="arrowRight" size={15} className="rtl:rotate-180" />
          </a>
        </div>
      </div>
    </section>
  );
};

export const SectionTitle = SectionHeading;
