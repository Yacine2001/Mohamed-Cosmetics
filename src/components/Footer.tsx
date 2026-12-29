import { Link } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icons";

export const Footer = () => {
  const { settings, categories, lang } = useStore();
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="mt-6 scroll-mt-24 border-t border-nude/30 bg-white">
      <div className="container-mc grid gap-9 py-11 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        <div>
          <div className="flex items-center gap-2.5">
            <BrandMark size={44} />
            <div>
              <p className="heading text-base font-semibold text-ink">{pick(settings.brandName, lang)}</p>
              <p className="text-[10.5px] tracking-wide text-ink-soft">{pick(settings.tagline, lang)}</p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-ink-soft">{dict["footer.about"][lang]}</p>
          <div className="mt-4 flex items-center gap-2">
            <a
              href={settings.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid size-9 place-items-center rounded-full bg-blush text-plum transition hover:bg-plum hover:text-white"
            >
              <Icon name="instagram" size={17} />
            </a>
            <a
              href={settings.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="grid size-9 place-items-center rounded-full bg-blush text-plum transition hover:bg-plum hover:text-white"
            >
              <Icon name="facebook" size={17} />
            </a>
            <a
              href={settings.maps}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Maps"
              className="grid size-9 place-items-center rounded-full bg-blush text-plum transition hover:bg-plum hover:text-white"
            >
              <Icon name="mapPin" size={17} />
            </a>
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              aria-label={settings.phone}
              className="grid size-9 place-items-center rounded-full bg-blush text-plum transition hover:bg-plum hover:text-white"
            >
              <Icon name="phone" size={17} />
            </a>
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold tracking-[0.14em] text-ink uppercase">{dict["footer.shop"][lang]}</p>
          <ul className="space-y-2 text-xs text-ink-soft">
            {categories.slice(0, 6).map((category) => (
              <li key={category.id}>
                <a href={`/#catalogue?cat=${category.id}`} className="transition hover:text-plum">
                  {pick(category.name, lang)}
                </a>
              </li>
            ))}
            <li>
              <Link to="/favoris" className="transition hover:text-plum">
                {dict["nav.favorites"][lang]}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold tracking-[0.14em] text-ink uppercase">{dict["footer.help"][lang]}</p>
          <ul className="space-y-2.5 text-xs text-ink-soft">
            <li className="flex items-start gap-2">
              <Icon name="mapPin" size={15} className="mt-0.5 shrink-0 text-plum" />
              <a href={settings.maps} target="_blank" rel="noreferrer" className="hover:text-plum">
                CHG6+J93, Oued Djer, Blida — Algérie
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="phone" size={15} className="mt-0.5 shrink-0 text-plum" />
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} dir="ltr" className="price-ltr hover:text-plum">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="clock" size={15} className="mt-0.5 shrink-0 text-plum" />
              <span>{pick(settings.hours, lang)}</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon name="shield" size={15} className="mt-0.5 shrink-0 text-plum" />
              <span>{pick(settings.deliveryMessage, lang)}</span>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-bold tracking-[0.14em] text-ink uppercase">
            {dict["footer.delivery"][lang]}
          </p>
          <div className="rounded-2xl border border-plum/15 bg-linear-to-br from-blush to-white p-4">
            <div className="flex items-center gap-2 text-plum">
              <Icon name="truck" size={18} />
              <span className="text-xs font-bold">58 wilayas</span>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-soft">
              {dict["delivery.badge"][lang]}
            </p>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-plum">
              <Icon name="check" size={13} />
              Cash on Delivery
            </div>
          </div>
          <Link
            to="/admin"
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-soft transition hover:text-plum"
          >
            <Icon name="chart" size={14} />
            {dict["nav.admin"][lang]}
          </Link>
        </div>
      </div>

      <div className="border-t border-nude/25">
        <div className="container-mc flex flex-col items-center justify-between gap-2 py-5 text-center text-[10.5px] text-ink-soft sm:flex-row sm:text-start">
          <p>
            © {year} {pick(settings.brandName, lang)}. {dict["footer.rights"][lang]}
          </p>
          <p className="text-ink-soft/70">{dict["footer.prototype"][lang]}</p>
        </div>
      </div>
      <div className="h-20 lg:h-0" aria-hidden="true" />
    </footer>
  );
};
