import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icons";

const linkClass =
  "inline-flex items-center gap-1.5 text-[12px] text-white/70 transition hover:text-white";

export const Footer = () => {
  const { settings, categories, lang, notify } = useStore();
  const year = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    if (!ok) {
      setError(true);
      notify(dict["newsletter.invalid"][lang], "error");
      return;
    }
    setError(false);
    setDone(true);
    setEmail("");
    notify(dict["newsletter.success"][lang]);
  };

  const useful = [
    { label: dict["nav.home"][lang], to: "/" },
    { label: dict["nav.categories"][lang], to: "/#univers" },
    { label: dict["nav.promotions"][lang], to: "/#promotions" },
    { label: dict["nav.new"][lang], to: "/#nouveautes" },
    { label: dict["nav.about"][lang], to: "/#apropos" },
    { label: dict["nav.favorites"][lang], to: "/favoris" },
    { label: dict["nav.admin"][lang], to: "/admin" },
  ];

  return (
    <footer
      id="contact"
      className="relative mt-2 scroll-mt-32 overflow-hidden text-white"
      style={{ backgroundImage: "linear-gradient(165deg,#2A0630 0%,#43094A 42%,#5D1264 100%)" }}
    >
      <div
        className="pointer-events-none absolute -top-24 start-0 size-80 rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle,#D95FA2,transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-28 end-10 size-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle,#A81E76,transparent 70%)" }}
      />

      <div className="container-mc relative grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.85fr_0.9fr_1.35fr] lg:gap-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <span className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-[0_10px_24px_-16px_rgba(0,0,0,0.8)] ring-1 ring-white/25">
              <BrandMark className="h-11 w-auto sm:h-12" blend={false} />
            </span>
            <div>
              <p className="heading text-[1.05rem] leading-none font-semibold text-white">
                {pick(settings.brandName, lang)}
              </p>
              <p className="mt-1.5 text-[9.5px] tracking-[0.18em] text-rose-soft/90 uppercase">
                {pick(settings.tagline, lang)}
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-xs text-[12px] leading-relaxed text-white/65">
            {dict["footer.about"][lang]}
          </p>

          <div className="mt-4 flex items-center gap-2">
            <a
              href={settings.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-plum"
            >
              <Icon name="instagram" size={16} />
            </a>
            <a
              href={settings.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-plum"
            >
              <Icon name="facebook" size={16} />
            </a>
            <a
              href={settings.maps}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Maps"
              className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-plum"
            >
              <Icon name="mapPin" size={16} />
            </a>
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              aria-label={settings.phone}
              className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-plum"
            >
              <Icon name="phone" size={16} />
            </a>
          </div>

          <ul className="mt-4 space-y-2 text-[11.5px] text-white/60">
            <li className="flex items-start gap-2">
              <Icon name="mapPin" size={14} className="mt-0.5 shrink-0 text-rose-soft" />
              <a href={settings.maps} target="_blank" rel="noreferrer" className="hover:text-white">
                CHG6+J93, Oued Djer, Blida — Algérie
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="clock" size={14} className="mt-0.5 shrink-0 text-rose-soft" />
              <span>{pick(settings.hours, lang)}</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="shield" size={14} className="mt-0.5 shrink-0 text-rose-soft" />
              <span>{pick(settings.deliveryMessage, lang)}</span>
            </li>
          </ul>
        </div>

        {/* Useful links */}
        <div>
          <p className="mb-3.5 text-[10.5px] font-bold tracking-[0.16em] text-white/90 uppercase">
            {dict["footer.useful"][lang]}
          </p>
          <ul className="space-y-2.5">
            {useful.map((item) => (
              <li key={item.to + item.label}>
                <Link to={item.to} className={linkClass}>
                  <span className="size-1 rounded-full bg-rose-soft/70" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div>
          <p className="mb-3.5 text-[10.5px] font-bold tracking-[0.16em] text-white/90 uppercase">
            {dict["footer.categories_col"][lang]}
          </p>
          <ul className="space-y-2.5">
            {categories.map((category) => (
              <li key={category.id}>
                <Link to={`/#catalogue?cat=${category.id}`} className={linkClass}>
                  <span className="size-1 rounded-full bg-rose-soft/70" />
                  {pick(category.name, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Newsletter + info */}
        <div>
          <p className="mb-3.5 text-[10.5px] font-bold tracking-[0.16em] text-white/90 uppercase">
            {dict["footer.info"][lang]}
          </p>
          <div className="rounded-2xl border border-white/12 bg-white/8 p-4 backdrop-blur">
            <p className="heading text-[0.95rem] leading-snug text-white">{dict["newsletter.title"][lang]}</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/60">{dict["newsletter.text"][lang]}</p>
            <form onSubmit={subscribe} className="mt-3">
              <div className="flex items-center gap-1.5">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(false);
                    setDone(false);
                  }}
                  placeholder={dict["newsletter.placeholder"][lang]}
                  aria-label={dict["newsletter.placeholder"][lang]}
                  aria-invalid={error}
                  className={`h-9 min-w-0 flex-1 rounded-full border bg-white/95 px-3.5 text-[11.5px] text-ink placeholder:text-ink-soft/70 focus:outline-none ${
                    error ? "border-[#FFB4B4]" : "border-transparent focus:border-rose-soft"
                  }`}
                />
                <button
                  type="submit"
                  className="h-9 shrink-0 rounded-full px-3.5 text-[11px] font-bold text-white transition hover:brightness-110 active:scale-95"
                  style={{ backgroundImage: "linear-gradient(120deg,#A81E76,#D95FA2)" }}
                >
                  {dict["newsletter.cta"][lang]}
                </button>
              </div>
              <p
                className={`mt-2 flex items-center gap-1 text-[10px] ${
                  done ? "text-[#9EE7C1]" : error ? "text-[#FFB4B4]" : "text-white/45"
                }`}
                role="status"
              >
                <Icon name={done ? "check" : error ? "x" : "shield"} size={11} />
                {done
                  ? dict["newsletter.success"][lang]
                  : error
                    ? dict["newsletter.invalid"][lang]
                    : dict["newsletter.note"][lang]}
              </p>
            </form>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <Icon name="truck" size={15} className="text-rose-soft" />
            <p className="text-[10.5px] font-semibold text-white/80">
              58 wilayas · {dict["trust.cod"][lang]}
            </p>
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              dir="ltr"
              className="price-ltr ms-auto text-[10.5px] font-bold text-white/90 hover:text-rose-soft"
            >
              {settings.phone}
            </a>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-mc flex flex-col items-center justify-between gap-2 py-4 text-center text-[10.5px] text-white/55 sm:flex-row sm:text-start">
          <p>
            © {year} {pick(settings.brandName, lang)}. {dict["footer.rights"][lang]}
          </p>
          <p className="flex items-center gap-1.5 text-white/40">
            <span className="size-1 rounded-full bg-rose-soft/70" />
            {dict["footer.made"][lang]}
          </p>
        </div>
      </div>
      <div className="h-20 lg:h-0" aria-hidden="true" />
    </footer>
  );
};
