type Props = {
  /** Height/size utilities, e.g. `h-12 lg:h-14` (width follows the logo ratio). */
  className?: string;
  /** `multiply` blends the logo's white background into light surfaces. */
  blend?: boolean;
};

/**
 * Official brand logo — the supplied `Brand Logo_2.png` asset, used as-is
 * (never redrawn, recoloured or substituted). Rendered with `object-contain`
 * so its proportions are always preserved.
 */
export const BrandMark = ({ className = "h-11", blend = true }: Props) => (
  <img
    src="/brand-logo.png"
    alt="Mohamed Cosmétique"
    draggable={false}
    className={`w-auto max-w-none shrink-0 object-contain select-none ${
      blend ? "mix-blend-multiply" : ""
    } ${className}`}
  />
);

export const WordMark = ({ brand, tagline }: { brand: string; tagline?: string }) => (
  <span className="flex flex-col leading-none">
    <span className="heading text-[1.05rem] font-semibold tracking-tight text-ink sm:text-[1.25rem]">
      {brand}
    </span>
    {tagline ? (
      <span className="mt-1 hidden text-[10px] font-medium tracking-[0.14em] text-ink-soft/80 uppercase sm:block">
        {tagline}
      </span>
    ) : null}
  </span>
);
