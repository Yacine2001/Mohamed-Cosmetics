import { useLocation, useNavigate } from "react-router-dom";
import { useCartDetails, useStore } from "../store";
import { dict } from "../i18n";
import { Icon, type IconName } from "./Icons";

type Tab = {
  key: string;
  label: string;
  icon: IconName;
  badge?: number;
  active: boolean;
  onClick: () => void;
};

export const BottomNav = () => {
  const { lang, favorites, setCartOpen, cartOpen } = useStore();
  const { count } = useCartDetails();
  const navigate = useNavigate();
  const location = useLocation();

  const onShop = location.pathname === "/" || location.pathname.startsWith("/produit");
  const onFavorites = location.pathname.startsWith("/favoris");

  const tabs: Tab[] = [
    {
      key: "boutique",
      label: dict["nav.boutique"][lang],
      icon: "home",
      active: onShop,
      onClick: () => navigate("/"),
    },
    {
      key: "favoris",
      label: dict["nav.favorites"][lang],
      icon: "heart",
      badge: favorites.length,
      active: onFavorites,
      onClick: () => navigate("/favoris"),
    },
    {
      key: "panier",
      label: dict["nav.cart"][lang],
      icon: "bag",
      badge: count,
      active: cartOpen,
      onClick: () => setCartOpen(true),
    },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-nude/30 glass lg:hidden"
      aria-label="Navigation principale"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-md items-stretch justify-around px-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={tab.onClick}
            aria-current={tab.active ? "page" : undefined}
            className="group relative flex flex-1 flex-col items-center gap-1 py-2.5 transition active:scale-95"
          >
            {tab.active ? (
              <span
                className="absolute top-0 h-[3px] w-9 rounded-full"
                style={{ backgroundImage: "linear-gradient(90deg,#7E1F86,#D95FA2)" }}
              />
            ) : null}
            <span className={`relative ${tab.active ? "text-plum" : "text-ink-soft/70"}`}>
              <Icon name={tab.icon} size={21} filled={tab.active && tab.icon === "heart"} strokeWidth={1.8} />
              {tab.badge && tab.badge > 0 ? (
                <span
                  dir="ltr"
                  className="absolute -top-1.5 -end-2.5 grid min-w-[17px] place-items-center rounded-full bg-rose px-1 text-[9.5px] leading-4 font-bold text-white ring-2 ring-white"
                >
                  {tab.badge > 9 ? "9+" : tab.badge}
                </span>
              ) : null}
            </span>
            <span
              className={`text-[10px] font-semibold ${tab.active ? "text-plum" : "text-ink-soft/80"}`}
            >
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export const FloatingSocial = () => {
  const { settings, lang } = useStore();
  return (
    <div className="fixed bottom-[calc(6.6rem+env(safe-area-inset-bottom))] end-3 z-30 hidden flex-col gap-2 lg:bottom-6 lg:end-5 lg:flex">
      {[
        { href: settings.instagram, icon: "instagram" as const, label: "Instagram" },
        { href: settings.facebook, icon: "facebook" as const, label: "Facebook" },
        { href: settings.maps, icon: "mapPin" as const, label: dict["section.visit"][lang] },
      ].map((social) => (
        <a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noreferrer"
          aria-label={social.label}
          title={social.label}
          className="grid size-11 place-items-center rounded-full border border-nude/40 bg-white/95 text-plum shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:bg-plum hover:text-white"
        >
          <Icon name={social.icon} size={18} />
        </a>
      ))}
    </div>
  );
};
