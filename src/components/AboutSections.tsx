import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { Icon } from "./Icons";
import { BrandMark } from "./BrandMark";
import { SectionHeading } from "./ui";

export const TrustStrip = () => {
  const { lang } = useStore();
  const items = [
    { icon: "truck" as const, title: dict["trust.cod"][lang], sub: dict["trust.cod_sub"][lang] },
    { icon: "shield" as const, title: dict["trust.authentic"][lang], sub: dict["trust.authentic_sub"][lang] },
    { icon: "clock" as const, title: dict["trust.shipping"][lang], sub: dict["trust.shipping_sub"][lang] },
    { icon: "sparkles" as const, title: dict["trust.advice"][lang], sub: dict["trust.advice_sub"][lang] },
  ];
  return (
    <section className="container-mc relative z-10 mt-4 sm:mt-5">
      <div className="grid grid-cols-2 gap-2.5 rounded-[24px] border border-nude/30 bg-white/95 p-3 shadow-[0_24px_50px_-40px_rgba(60,10,66,0.7)] backdrop-blur sm:gap-3 sm:p-4 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="flex items-center gap-2.5 rounded-2xl px-1 py-1.5 sm:px-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blush text-plum sm:size-10">
              <Icon name={item.icon} size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-bold text-ink sm:text-xs">{item.title}</p>
              <p className="truncate text-[10px] text-ink-soft sm:text-[11px]">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const StorySection = () => {
  const { settings, lang } = useStore();
  return (
    <section id="story" className="container-mc scroll-mt-24 py-10 sm:py-16">
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="relative order-2 lg:order-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-blush shadow-[0_20px_40px_-30px_rgba(60,10,66,0.8)]">
              <img src="/images/products/rouge-rosewood.jpg" alt="" className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="relative mt-8 aspect-[3/4] overflow-hidden rounded-[24px] bg-blush shadow-[0_20px_40px_-30px_rgba(60,10,66,0.8)]">
              <img src="/images/products/brosse-plum.jpg" alt="" className="h-full w-full object-cover" loading="lazy" />
            </div>
          </div>
          <div className="absolute -bottom-4 start-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-nude/40 bg-white px-4 py-2 shadow-lg rtl:translate-x-1/2">
            <BrandMark size={26} />
            <span className="text-[11px] font-bold text-plum">Oued Djer</span>
            <span className="text-[11px] text-ink-soft">· {pick(settings.hours, lang)}</span>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            eyebrow={dict["section.story"][lang]}
            title={dict["section.story_title"][lang]}
            subtitle={dict["section.story_text"][lang]}
          />
          <div className="space-y-3">
            <a
              href={settings.maps}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-nude/30 bg-white p-3 transition hover:border-plum/40 hover:shadow-md"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush text-plum">
                <Icon name="mapPin" size={18} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-ink">Oued Djer, Blida</span>
                <span className="block truncate text-[11px] text-ink-soft">CHG6+J93 Mohamed-cosmétiques</span>
              </span>
              <Icon name="external" size={16} className="ms-auto text-ink-soft" />
            </a>
            <div className="flex flex-wrap gap-2">
              <a href={settings.instagram} target="_blank" rel="noreferrer" className="btn btn-outline text-xs">
                <Icon name="instagram" size={16} /> Instagram
              </a>
              <a href={settings.facebook} target="_blank" rel="noreferrer" className="btn btn-outline text-xs">
                <Icon name="facebook" size={16} /> Facebook
              </a>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="btn btn-primary text-xs">
                <Icon name="phone" size={15} />
                <span dir="ltr" className="price-ltr">
                  {settings.phone}
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
