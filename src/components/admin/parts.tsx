import type { ReactNode } from "react";
import type { Lang, Localized } from "../../types";
import { Icon } from "../Icons";
import { Overlay } from "../ui";

export const AdminCard = ({
  children,
  className = "",
  padding = "md",
}: {
  children: ReactNode;
  className?: string;
  padding?: "md" | "sm" | "none";
}) => (
  <div
    className={`rounded-3xl border border-nude/30 bg-white shadow-[0_18px_40px_-34px_rgba(60,10,66,0.6)] ${
      padding === "md" ? "p-4 sm:p-5" : padding === "sm" ? "p-3 sm:p-4" : ""
    } ${className}`}
  >
    {children}
  </div>
);

export const Field = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  error,
  hint,
  id,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  error?: string;
  hint?: string;
  id?: string;
}) => (
  <label className="block" htmlFor={id}>
    <span className="label">{label}</span>
    <input
      id={id}
      type={type}
      className="field"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={Boolean(error)}
    />
    {hint && !error ? <span className="mt-1 block text-[10.5px] text-ink-soft/80">{hint}</span> : null}
    {error ? <span className="mt-1 block text-[10.5px] font-medium text-[#C0392B]">{error}</span> : null}
  </label>
);

export const LocalizedField = ({
  label,
  value,
  onChange,
  lang,
  multiline = false,
}: {
  label: string;
  value: Localized;
  onChange: (value: Localized) => void;
  lang: Lang;
  multiline?: boolean;
}) => (
  <div className="grid gap-2 sm:grid-cols-2">
    {(["fr", "ar"] as const).map((code) => (
      <label key={code} className="block">
        <span className="label">
          {label} · {code.toUpperCase()}
          {lang === code ? <span className="ms-1 text-plum">•</span> : null}
        </span>
        {multiline ? (
          <textarea
            className="field min-h-20 resize-y"
            dir={code === "ar" ? "rtl" : "ltr"}
            value={value[code]}
            onChange={(event) => onChange({ ...value, [code]: event.target.value })}
          />
        ) : (
          <input
            className="field"
            dir={code === "ar" ? "rtl" : "ltr"}
            value={value[code]}
            onChange={(event) => onChange({ ...value, [code]: event.target.value })}
          />
        )}
      </label>
    ))}
  </div>
);

export const TrendBadge = ({
  value,
  labels,
  invert = false,
}: {
  value: number | null;
  labels: { up: string; down: string; new: string };
  invert?: boolean;
}) => {
  if (value === null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blush px-2 py-1 text-[10.5px] font-bold text-plum">
        <Icon name="sparkles" size={11} />
        {labels.new}
      </span>
    );
  }
  const positive = invert ? value <= 0 : value >= 0;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10.5px] font-bold"
      style={{
        background: positive ? "rgba(46,158,107,0.12)" : "rgba(192,57,43,0.12)",
        color: positive ? "#1F7A52" : "#9B2C20",
      }}
      title={`${positive ? labels.up : labels.down} ${Math.abs(value).toFixed(1)}%`}
    >
      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="3">
        <path d={positive ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span dir="ltr" className="price-ltr">
        {positive ? "+" : ""}
        {value.toFixed(1)}%
      </span>
    </span>
  );
};

export const ConfirmDialog = ({
  open,
  title,
  text,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  danger = true,
}: {
  open: boolean;
  title: string;
  text?: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) => (
  <Overlay open={open} onClose={onCancel} panelClassName="sm:max-w-md">
    <div className="p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full"
          style={{ background: danger ? "rgba(192,57,43,0.12)" : "var(--color-blush)", color: danger ? "#C0392B" : "#7E1F86" }}
        >
          <Icon name="trash" size={19} />
        </span>
        <div>
          <h3 className="heading text-lg text-ink">{title}</h3>
          {text ? <p className="mt-1 text-xs leading-relaxed text-ink-soft">{text}</p> : null}
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" className="btn btn-ghost text-xs" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="btn text-xs text-white"
          style={{ background: danger ? "linear-gradient(120deg,#8E2A2A,#C0392B)" : "linear-gradient(120deg,#7E1F86,#D95FA2)" }}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </Overlay>
);
