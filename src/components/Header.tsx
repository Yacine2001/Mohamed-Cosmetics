import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore, useCartDetails } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { BrandMark } from "./BrandMark";
import { Icon, type IconName } from "./Icons";

/* -------------------------------------------------------------------------- */
/*                              Language switcher                             */
/* -------------------------------------------------------------------------- */

export const LangSwitcher = ({
  compact = false,
  tone = "light",
}: {
  compact?: boolean;
  tone?: "light" | "dark";
}) => {
  const { lang, setLang } = useStore();
  const dark = tone === "dark";

  return (
    <div
      className={`inline-flex items-center rounded-full p-0.5 ${
        dark ? "border border-white/25 bg-white/10" : "bg-blush"
      }`}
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
            compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1 text-[11px]"
          } ${
            lang === code
              ? dark
                ? "bg-white text-plum shadow-sm"
                : "bg-white text-plum shadow-sm"
              : dark
                ? "text-white/80 hover:text-white"
                : "text-ink-soft/80 hover:text-plum"
          }`}
        >
          {code === "fr" ? "FR" : "AR"}
        </button>
      ))}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Top bar                                   */
/* -------------------------------------------------------------------------- */

export const AnnouncementBar = () => {
  const { settings, lang } = useStore();

  return (
    <div
      className="relative overflow-hidden text-white"
      style={{ background: "linear-gradient(90deg,#43094A 0%,#7E1F86 48%,#A81E76 100%)" }}
    >
      <div className="container-mc flex h-9 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4 text-[10.5px] font-medium tracking-wide">
          <span className="flex min-w-0 items-center gap-1.5">
            <Icon name="truck" size={13} className="shrink-0 text-rose-soft" />
            <span className="truncate">{pick(settings.announcement, lang)}</span>
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <Icon name="shield" size={13} className="text-rose-soft" />
            {dict["top.authentic"][lang]}
          </span>
          <a
            href={`tel:${settings.phone.replace(/\s/g, "")}`}
            className="hidden items-center gap-1.5 transition hover:text-rose-soft md:flex"
          >
            <Icon name="phone" size={12} />
            <span dir="ltr" className="price-ltr">
              {settings.phone}
            </span>
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <div className="hidden items-center gap-0.5 sm:flex">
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
          <span className="mx-1 hidden h-4 w-px bg-white/25 sm:block" />
          <LangSwitcher compact tone="dark" />
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                Search form                                 */
/* -------------------------------------------------------------------------- */

const SearchBar = ({ className = "" }: { className?: string }) => {
  const { lang, search, setSearch, notify } = useStore();
  const [value, setValue] = useState(search);

  useEffect(() => setValue(search), [search]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setSearch(value);
    if (value.trim()) {
      notify(`${dict["header.searchBtn"][lang]} · “${value.trim()}”`);
    }
    window.setTimeout(() => {
      document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  return (
    <form onSubmit={submit} role="search" className={`relative w-full max-w-xl ${className}`}>
      <Icon
        name="search"
        size={17}
        className="pointer-events-none absolute top-1/2 start-4 -translate-y-1/2 text-ink-soft"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          setSearch(event.target.value);
        }}
        placeholder={dict["header.search"][lang]}
        aria-label={dict["header.search"][lang]}
        className="h-11 w-full rounded-full border border-nude/60 bg-pearl ps-11 pe-28 text-[12.5px] text-ink transition placeholder:text-ink-soft/70 focus:border-plum/60 focus:bg-white focus:outline-none"
      />
      <button
        type="submit"
        className="absolute end-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full px-3.5 text-[11.5px] font-bold text-white transition hover:brightness-105 active:scale-95"
        style={{ background: "linear-gradient(120deg,#A81E76,#D95FA2)" }}
      >
        {dict["header.searchBtn"][lang]}
      </button>
    </form>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Header actions                                */
/* -------------------------------------------------------------------------- */

const Badge = ({ count }: { count: number }) => (
  <span
    dir="ltr"
    className="absolute -top-1 -end-1.5 grid min-w-[17px] place-items-center rounded-full px-1 text-[9.5px] leading-4 font-bold text-white ring-2 ring-white"
    style={{ background: "linear-gradient(120deg,#A81E76,#D95FA2)" }}
  >
    {count > 9 ? "9+" : count}
  </span>
);

const HeaderAction = ({
  icon,
  label,
  count,
  onClick,
  to,
  active = false,
}: {
  icon: IconName;
  label: string;
  count?: number;
  onClick?: () => void;
  to?: string;
  active?: boolean;
}) => {
  const className = `group relative flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 transition hover:text-plum ${
    active ? "text-plum" : "text-ink-soft"
  }`;
  const content = (
    <>
      <span className="relative">
        <Icon name={icon} size={20} />
        {count && count > 0 ? <Badge count={count} /> : null}
      </span>
      <span className="hidden text-[9.5px] leading-none font-semibold lg:block">{label}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className} aria-label={label} title={label}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className} aria-label={label} title={label}>
      {content}
    </button>
  );
};

const AccountMenu = () => {
  const { lang, settings } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <HeaderAction
        icon="users"
        label={dict["header.account"][lang]}
        onClick={() => setOpen((value) => !value)}
        active={open}
      />
      {open ? (
        <div className="absolute end-0 top-full z-50 mt-2 w-56 animate-fade-up overflow-hidden rounded-2xl border border-nude/40 bg-white shadow-xl">
          <p className="border-b border-nude/25 px-3.5 py-2.5 text-[10px] font-semibold text-ink-soft">
            {dict["header.accountNote"][lang]}
          </p>
          <Link
            to="/admin"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3.5 py-2.5 text-[11.5px] font-semibold text-ink transition hover:bg-blush hover:text-plum"
          >
            <Icon name="chart" size={15} /> {dict["header.accountAdmin"][lang]}
          </Link>
          <Link
            to="/favoris"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3.5 py-2.5 text-[11.5px] font-semibold text-ink transition hover:bg-blush hover:text-plum"
          >
            <Icon name="heart" size={15} /> {dict["nav.favorites"][lang]}
          </Link>
          <a
            href={`tel:${settings.phone.replace(/\s/g, "")}`}
            className="flex items-center gap-2 border-t border-nude/25 px-3.5 py-2.5 text-[11.5px] font-semibold text-ink transition hover:bg-blush hover:text-plum"
          >
            <Icon name="phone" size={15} /> {dict["header.accountHelp"][lang]}
          </a>
        </div>
      ) : null}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                               Desktop nav                                  */
/* -------------------------------------------------------------------------- */

const DesktopNav = () => {
  const { lang, settings } = useStore();
  const location = useLocation();
  const isHome = location.pathname === "/";

  const links: Array<{ label: string; to: string; active?: boolean }> = [
    { label: dict["nav.home"][lang], to: "/", active: isHome && !location.hash },
    { label: dict["nav.categories"][lang], to: "/#univers" },
    { label: dict["nav.promotions"][lang], to: "/#promotions" },
    { label: dict["nav.new"][lang], to: "/#nouveautes" },
    { label: dict["nav.about"][lang], to: "/#apropos" },
    { label: dict["nav.contact"][lang], to: "/#contact" },
  ];

  return (
    <nav className="hidden border-t border-nude/25 bg-white/85 lg:block" aria-label="Navigation">
      <div className="container-mc flex items-center gap-1 py-1.5">
        {links.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className={`rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
              link.active
                ? "bg-plum text-white shadow-sm"
                : "text-ink-soft hover:bg-blush hover:text-plum"
            }`}
          >
            {link.label}
          </Link>
        ))}
        <a
          href={`tel:${settings.phone.replace(/\s/g, "")}`}
          className="ms-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11.5px] font-bold text-white transition hover:brightness-110"
          style={{ background: "linear-gradient(120deg,#A81E76,#D95FA2)" }}
        >
          <Icon name="phone" size={13} />
          {dict["nav.contactCta"][lang]}
        </a>
      </div>
    </nav>
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Header                                    */
/* -------------------------------------------------------------------------- */

export const Header = () => {
  const { lang, settings, favorites, setCartOpen } = useStore();
  const { count } = useCartDetails();
  const location = useLocation();

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-nude/30 bg-white/95 backdrop-blur-md">
      <div className="container-mc flex h-14 items-center gap-3 lg:h-[74px] lg:gap-6">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5"
          aria-label={pick(settings.brandName, lang)}
        >
          <BrandMark size={40} className="shrink-0 drop-shadow-sm sm:size-11" />
          <span className="flex min-w-0 flex-col leading-none">
            <span className="heading truncate text-[1rem] font-semibold tracking-tight text-ink sm:text-[1.2rem]">
              {pick(settings.brandName, lang)}
            </span>
            <span className="mt-1 hidden text-[9px] font-semibold tracking-[0.18em] text-plum/80 uppercase sm:block">
              {pick(settings.tagline, lang)}
            </span>
          </span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center lg:flex">
          <SearchBar />
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-0.5 sm:gap-1.5">
          <AccountMenu />
          <HeaderAction
            icon="heart"
            label={dict["header.favorites"][lang]}
            count={favorites.length}
            to="/favoris"
            active={location.pathname.startsWith("/favoris")}
          />
          <span className="mx-0.5 hidden h-7 w-px bg-nude/40 sm:block" />
          <HeaderAction
            icon="bag"
            label={dict["header.cart"][lang]}
            count={count}
            onClick={() => setCartOpen(true)}
          />
        </div>
      </div>

      <DesktopNav />
    </header>
    <div className="border-b border-nude/25 bg-white lg:hidden">
      <div className="container-mc py-2">
        <SearchBar />
      </div>
    </div>
    </>
  );
};
