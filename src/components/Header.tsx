import { Link, useLocation } from "react-router-dom";
import { useStore, useCartDetails } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { BrandMark, WordMark } from "./BrandMark";
import { Icon } from "./Icons";

export const LangSwitcher = ({ compact = false }: { compact?: boolean }) => {
  const { lang, setLang } = useStore();
  return (
    <div
      className="inline-flex items-center rounded-full bg-blush p-0.5"
      role="group"
      aria-label={dict["common.language"][lang]}
    >
      {(["fr", "ar"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`rounded-full font-bold transition-all duration-300 ${
            compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
          } ${
            lang === code
              ? "bg-white text-plum shadow-sm"
              : "text-ink-soft/80 hover:text-plum"
          }`}
        >
          {code === "fr" ? "FR" : "AR"}
        </button>
      ))}
    </div>
  );
};

export const AnnouncementBar = () => {
  const { settings, lang } = useStore();
  const message = pick(settings.announcement, lang);
  return (
    <div className="relative overflow-hidden bg-plum-deep text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: "linear-gradient(90deg,#3C0A42,#7E1F86 45%,#3C0A42)" }}
      />
      <div className="relative flex h-9 items-center">
        <div className="relative flex-1 overflow-hidden">
          <div className="marquee-track items-center gap-8 whitespace-nowrap text-[11px] font-medium tracking-wide">
            {[0, 1].map((group) => (
              <span
                key={group}
                aria-hidden={group === 1}
                className="flex items-center gap-8"
              >
                {[0, 1, 2].map((i) => (
                  <span key={i} className="flex items-center gap-2">
                    <Icon name={i === 1 ? "shield" : "truck"} size={13} className="text-rose-soft" />
                    {message}
                    <span className="text-rose-soft/60">•</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
        <div className="hidden shrink-0 items-center gap-1.5 border-s border-white/15 px-3 sm:flex">
          <a
            href={settings.instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
            className="grid size-6 place-items-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <Icon name="instagram" size={13} />
          </a>
          <a
            href={settings.facebook}
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
            className="grid size-6 place-items-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <Icon name="facebook" size={13} />
          </a>
          <a
            href={settings.maps}
            target="_blank"
            rel="noreferrer"
            aria-label="Google Maps"
            className="grid size-6 place-items-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
          >
            <Icon name="mapPin" size={13} />
          </a>
        </div>
      </div>
    </div>
  );
};

export const Header = () => {
  const { lang, settings, favorites, setCartOpen } = useStore();
  const { count } = useCartDetails();
  const location = useLocation();
  const onFavorites = location.pathname.startsWith("/favoris");

  return (
    <header className="sticky top-0 z-40 border-b border-nude/25 glass">
      <div className="container-mc flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5" aria-label={pick(settings.brandName, lang)}>
          <BrandMark size={42} className="shrink-0 drop-shadow-sm" />
          <WordMark brand={pick(settings.brandName, lang)} tagline={pick(settings.tagline, lang)} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <Link to="/" className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-blush hover:text-plum">
            {dict["nav.boutique"][lang]}
          </Link>
          <a href="/#catalogue" className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-blush hover:text-plum">
            {dict["section.categories"][lang]}
          </a>
          <Link
            to="/favoris"
            className={`rounded-full px-3.5 py-2 text-sm font-medium transition hover:bg-blush hover:text-plum ${
              onFavorites ? "text-plum" : "text-ink-soft"
            }`}
          >
            {dict["nav.favorites"][lang]}
          </Link>
          <a href="/#contact" className="rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition hover:bg-blush hover:text-plum">
            {dict["nav.contact"][lang]}
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <LangSwitcher />
          <Link
            to="/favoris"
            aria-label={dict["nav.favorites"][lang]}
            className="relative hidden size-10 place-items-center rounded-full text-ink-soft transition hover:bg-blush hover:text-plum sm:grid"
          >
            <Icon name="heart" size={19} />
            {favorites.length > 0 ? <Badge count={favorites.length} /> : null}
          </Link>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={dict["nav.cart"][lang]}
            className="relative grid size-10 place-items-center rounded-full bg-plum text-white shadow-[0_10px_24px_-14px_rgba(126,31,134,0.9)] transition hover:bg-plum-dark active:scale-95"
          >
            <Icon name="bag" size={18} />
            {count > 0 ? <Badge count={count} tone="rose" /> : null}
          </button>
          <Link
            to="/admin"
            aria-label={dict["nav.admin"][lang]}
            title={dict["nav.admin"][lang]}
            className="hidden size-10 place-items-center rounded-full text-ink-soft transition hover:bg-blush hover:text-plum lg:grid"
          >
            <Icon name="chart" size={19} />
          </Link>
        </div>
      </div>
    </header>
  );
};

const Badge = ({ count, tone = "plum" }: { count: number; tone?: "plum" | "rose" }) => (
  <span
    className={`absolute -top-0.5 -end-0.5 grid min-w-[18px] place-items-center rounded-full px-1 text-[10px] font-bold text-white ring-2 ring-white ${
      tone === "rose" ? "bg-rose" : "bg-plum"
    }`}
    dir="ltr"
  >
    {count > 9 ? "9+" : count}
  </span>
);
