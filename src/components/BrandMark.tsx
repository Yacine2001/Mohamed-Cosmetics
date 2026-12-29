type Props = { size?: number; className?: string };

/** Vector brand mark — an original monogram built from the brand palette. */
export const BrandMark = ({ size = 44, className }: Props) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={className}
    role="img"
    aria-label="Mohamed Cosmétique"
  >
    <defs>
      <linearGradient id="bm-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#7E1F86" />
        <stop offset="52%" stopColor="#A12A7D" />
        <stop offset="100%" stopColor="#D95FA2" />
      </linearGradient>
      <linearGradient id="bm-sheen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
        <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="31" fill="url(#bm-grad)" />
    <circle cx="32" cy="32" r="27.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.42" strokeWidth="1" />
    <path
      d="M18.5 43V22.5l6.9 12.3 6.6-12.3V43"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="3.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M37.5 43V22.5m0 0h9.2M37.5 32.6h7.4"
      fill="none"
      stroke="#FFFFFF"
      strokeOpacity="0.85"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path d="M46 20.4c1.9-2.4 4.4-2.9 6.2-2.4-.4 2-2 4.2-4.4 4.7" fill="#FFFFFF" fillOpacity="0.9" />
    <circle cx="32" cy="32" r="31" fill="url(#bm-sheen)" />
  </svg>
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
