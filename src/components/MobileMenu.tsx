import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { BrandMark } from "./BrandMark";
import { LangSwitcher } from "./LangSwitcher";
import { Icon, type IconName } from "./Icons";

type Props = {
  open: boolean;
  onClose: () => void;
};

export const MobileMenu = ({ open, onClose }: Props) => {
  const { lang, settings, categories, products } = useStore();
  const [catsOpen, setCatsOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const links: Array<{ label: string; to: string; icon: IconName }> = [
    { label: dict["nav.home"][lang], to: "/", icon: "home" },
    { label: dict["nav.promotions"][lang], to: "/#promotions", icon: "tag" },
    { label: dict["nav.new"][lang], to: "/#nouveautes", icon: "sparkles" },
    { label: dict["nav.about"][lang], to: "/#apropos", icon: "leaf" },
    { label: dict["nav.contact"][lang], to: "/#contact", icon: "phone" },
  ];

  const countFor = (id: string) => products.filter((product) => product.categoryId === id).length;

  return createPortal(
    <div className="lg:hidden">
      <div
        className="fixed inset-0 z-[90] animate-fade-in bg-[#2A0630]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={dict["menu.title"][lang]}
        className="animate-menu fixed inset-y-0 start-0 z-[95] flex w-[87%] max-w-[344px] flex-col bg-white shadow-[0_30px_80px_-20px_rgba(42,6,48,0.65)]"
      >
        {/* Brand + close */}
        <div
          className="relative flex items-center justify-between gap-2 px-4 py-3.5 text-white"
          style={{ backgroundImage: "linear-gradient(135deg,#8C1D63 0%,#B0216F 55%,#D12B7D 100%)" }}
        >
          <Link to="/" onClick={onClose} className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
              <BrandMark className="h-10 w-auto" blend={false} />
            </span>
            <span className="heading truncate text-[0.95rem] font-semibold">
              {pick(settings.brandName, lang)}
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict["menu.close"][lang]}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur transition hover:bg-white/25 active:scale-95"
          >
            <Icon name="x" size={17} strokeWidth={2.2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-4">
          {/* Language */}
          <div className="mb-4 flex items-center justify-between rounded-2xl bg-blush/70 px-3 py-2">
            <span className="text-[10px] font-bold tracking-[0.14em] text-plum uppercase">
              {dict["common.language"][lang]}
            </span>
            <LangSwitcher />
          </div>

          <nav aria-label={dict["menu.title"][lang]} className="space-y-1">
            <Link
              to={links[0].to}
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-ink transition hover:bg-blush hover:text-plum"
            >
              <Icon name={links[0].icon} size={18} className="text-plum" />
              {links[0].label}
            </Link>

            {/* Categories (expandable, live from the admin) */}
            <button
              type="button"
              onClick={() => setCatsOpen((value) => !value)}
              aria-expanded={catsOpen}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-ink transition hover:bg-blush hover:text-plum"
            >
              <Icon name="layers" size={18} className="text-plum" />
              <span className="flex-1 text-start">{dict["nav.categories"][lang]}</span>
              <Icon
                name="chevronDown"
                size={15}
                className={`text-ink-soft transition-transform duration-300 ${catsOpen ? "rotate-180" : ""}`}
              />
            </button>

            {catsOpen ? (
              <div className="animate-fade-in ms-3 space-y-0.5 border-s border-nude/45 ps-2 pb-1">
                <Link
                  to="/#catalogue"
                  onClick={onClose}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[12.5px] font-semibold text-plum transition hover:bg-blush"
                >
                  {dict["common.all"][lang]}
                  <span dir="ltr" className="price-ltr text-[10.5px] text-ink-soft">
                    {products.length}
                  </span>
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/#catalogue?cat=${category.id}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[12.5px] text-ink-soft transition hover:bg-blush hover:text-plum"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="text-[13px]">{category.icon}</span>
                      <span className="truncate">{pick(category.name, lang)}</span>
                    </span>
                    <span dir="ltr" className="price-ltr shrink-0 text-[10.5px] text-ink-soft/70">
                      {countFor(category.id)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : null}

            {links.slice(1).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-ink transition hover:bg-blush hover:text-plum"
              >
                <Icon name={link.icon} size={18} className="text-plum" />
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="my-4 h-px bg-nude/30" />

          {/* Contact CTA */}
          <a
            href={`tel:${settings.phone.replace(/\s/g, "")}`}
            className="flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[12.5px] font-bold text-white shadow-md transition hover:brightness-110 active:scale-[0.99]"
            style={{ backgroundImage: "linear-gradient(120deg,#A81E76,#D95FA2)" }}
          >
            <Icon name="phone" size={15} />
            {dict["nav.contactCta"][lang]}
          </a>

          <div className="mt-3 flex items-center justify-between rounded-xl border border-nude/35 bg-pearl px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10.5px] font-semibold text-ink-soft">
              <Icon name="clock" size={12} className="text-plum" />
              {pick(settings.hours, lang)}
            </span>
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              dir="ltr"
              className="price-ltr text-[10.5px] font-bold text-plum"
            >
              {settings.phone}
            </a>
          </div>

          {/* Socials */}
          <div className="mt-4">
            <p className="mb-2 text-[9.5px] font-bold tracking-[0.16em] text-ink-soft/70 uppercase">
              {dict["footer.follow"][lang]}
            </p>
            <div className="flex items-center gap-2">
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="grid size-9 place-items-center rounded-full border border-nude/45 bg-white text-plum transition hover:bg-plum hover:text-white"
              >
                <Icon name="instagram" size={16} />
              </a>
              <a
                href={settings.facebook}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="grid size-9 place-items-center rounded-full border border-nude/45 bg-white text-plum transition hover:bg-plum hover:text-white"
              >
                <Icon name="facebook" size={16} />
              </a>
              <a
                href={settings.maps}
                target="_blank"
                rel="noreferrer"
                aria-label="Google Maps"
                className="grid size-9 place-items-center rounded-full border border-nude/45 bg-white text-plum transition hover:bg-plum hover:text-white"
              >
                <Icon name="mapPin" size={16} />
              </a>
              <a
                href={settings.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="grid size-9 place-items-center rounded-full border border-nude/45 bg-white text-plum transition hover:bg-plum hover:text-white"
              >
                <Icon name="whatsapp" size={16} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-nude/25 px-4 py-3 text-[10px] text-ink-soft/70">
          58 wilayas · {dict["trust.cod"][lang]}
        </div>
      </aside>
    </div>,
    document.body,
  );
};
