import { useStore } from "../store";
import { dict } from "../i18n";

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
              ? "bg-white text-plum shadow-sm"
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
