import { useEffect, type ReactNode } from "react";
import { formatPrice } from "../lib/utils";
import { Icon } from "./Icons";
import { useStore } from "../store";

export const Price = ({ value, className = "" }: { value: number; className?: string }) => (
  <span dir="ltr" style={{ unicodeBidi: "isolate", display: "inline-block" }} className={`price-ltr ${className}`}>
    {formatPrice(value)}
  </span>
);

export const DiscountPill = ({ percent, className = "" }: { percent: number; className?: string }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-sm ${className}`}
    style={{ backgroundImage: "linear-gradient(120deg,#7E1F86,#C0327F 60%,#D95FA2)" }}
  >
    −{percent}%
  </span>
);

export const StockPill = ({ stock, labels }: { stock: "in" | "low" | "out"; labels: [string, string, string] }) => {
  const map = {
    in: { text: labels[0], dot: "#2E9E6B", bg: "rgba(46,158,107,0.1)", fg: "#1F7A52" },
    low: { text: labels[1], dot: "#D98A2B", bg: "rgba(217,138,43,0.12)", fg: "#A5641A" },
    out: { text: labels[2], dot: "#C0392B", bg: "rgba(192,57,43,0.1)", fg: "#9B2C20" },
  }[stock];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={{ background: map.bg, color: map.fg }}
    >
      <span className="size-1.5 rounded-full" style={{ background: map.dot }} />
      {map.text}
    </span>
  );
};

export const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  action,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  center?: boolean;
}) => (
  <div className={`mb-6 flex flex-wrap items-end justify-between gap-3 ${center ? "flex-col text-center" : ""}`}>
    <div className={center ? "mx-auto max-w-xl" : "max-w-xl"}>
      {eyebrow ? <span className="eyebrow mb-2">{eyebrow}</span> : null}
      <h2 className="heading text-2xl text-ink sm:text-[2rem]">{title}</h2>
      {subtitle ? <p className="mt-2 text-sm leading-relaxed text-ink-soft">{subtitle}</p> : null}
    </div>
    {action}
  </div>
);

export const QtyStepper = ({
  value,
  onChange,
  min = 1,
  max = 20,
  compact = false,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  compact?: boolean;
}) => (
  <div
    className={`inline-flex items-center rounded-full border border-nude/50 bg-white ${compact ? "h-8" : "h-11"}`}
  >
    <button
      type="button"
      aria-label="−"
      onClick={() => onChange(Math.max(min, value - 1))}
      className="grid h-full w-9 place-items-center rounded-full text-ink-soft transition hover:text-plum"
    >
      <Icon name="minus" size={compact ? 13 : 16} />
    </button>
    <span
      dir="ltr"
      className={`min-w-6 text-center font-semibold tabular-nums ${compact ? "text-xs" : "text-sm"}`}
    >
      {value}
    </span>
    <button
      type="button"
      aria-label="+"
      onClick={() => onChange(Math.min(max, value + 1))}
      className="grid h-full w-9 place-items-center rounded-full text-ink-soft transition hover:text-plum"
    >
      <Icon name="plus" size={compact ? 13 : 16} />
    </button>
  </div>
);

export const useLockBody = (active: boolean) => {
  useEffect(() => {
    if (!active) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [active]);
};

export const Overlay = ({
  open,
  onClose,
  children,
  labelledBy,
  panelClassName = "",
  side = "sheet",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  labelledBy?: string;
  panelClassName?: string;
  side?: "sheet" | "drawer";
}) => {
  useLockBody(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex ${
        side === "drawer"
          ? "items-stretch justify-end"
          : "items-end justify-center sm:items-center"
      }`}
      role="presentation"
    >
      <div
        className="absolute inset-0 animate-fade-in bg-plum-deep/55 backdrop-blur-[3px]"
        onClick={onClose}
        role="presentation"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative z-10 flex w-full flex-col overflow-hidden bg-pearl shadow-2xl ${
          side === "drawer"
            ? "h-full max-h-none w-full animate-drawer sm:max-w-[26rem]"
            : "max-h-[92vh] animate-slide-up rounded-t-[28px] sm:max-h-[88vh] sm:max-w-2xl sm:rounded-[28px]"
        } ${panelClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

export const ModalHeader = ({
  title,
  subtitle,
  onClose,
  id,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  id?: string;
}) => (
  <div className="flex items-start justify-between gap-4 border-b border-nude/25 bg-white/70 px-5 py-4 backdrop-blur">
    <div>
      <h3 id={id} className="heading text-lg text-ink sm:text-xl">
        {title}
      </h3>
      {subtitle ? <p className="mt-1 text-xs text-ink-soft">{subtitle}</p> : null}
    </div>
    <button
      type="button"
      onClick={onClose}
      aria-label="close"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-blush text-plum transition hover:bg-nude/40"
    >
      <Icon name="x" size={18} />
    </button>
  </div>
);

export const Toast = () => {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(7.4rem+env(safe-area-inset-bottom))] z-[120] flex justify-center px-4 lg:bottom-8"
    >
      <div
        className="flex animate-slide-up items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-white shadow-xl"
        style={{
          background:
            toast.tone === "error"
              ? "linear-gradient(120deg,#8E2A2A,#C0392B)"
              : "linear-gradient(120deg,#5D1264,#A12A7D)",
        }}
      >
        <Icon name={toast.tone === "error" ? "x" : "check"} size={16} />
        {toast.text}
      </div>
    </div>
  );
};

export const EmptyState = ({
  icon = "sparkles",
  title,
  text,
  action,
}: {
  icon?: "sparkles" | "heart" | "bag" | "search" | "package";
  title: string;
  text?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-nude/60 bg-white/60 px-6 py-14 text-center">
    <div className="mb-4 grid size-14 place-items-center rounded-full bg-blush text-plum">
      <Icon name={icon} size={24} />
    </div>
    <p className="heading text-lg text-ink">{title}</p>
    {text ? <p className="mt-2 max-w-sm text-sm text-ink-soft">{text}</p> : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
