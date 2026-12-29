import { useState } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { Icon } from "../components/Icons";
import { AdminCard, ConfirmDialog } from "../components/admin/parts";

type Notify = (text: string, tone?: "success" | "error") => void;

export const AdminCategories = ({ notify }: { notify: Notify }) => {
  const { categories, products, lang, addCategory, updateCategory, deleteCategory, moveCategory } = useStore();
  const [draft, setDraft] = useState({ icon: "✨", fr: "", ar: "" });
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const countFor = (id: string) => products.filter((product) => product.categoryId === id).length;

  const add = () => {
    if (!draft.fr.trim() && !draft.ar.trim()) {
      notify(dict["common.required"][lang], "error");
      return;
    }
    addCategory({
      icon: draft.icon || "✨",
      name: { fr: draft.fr.trim() || draft.ar.trim(), ar: draft.ar.trim() || draft.fr.trim() },
    });
    setDraft({ icon: "✨", fr: "", ar: "" });
    notify(dict["admin.content.saved"][lang]);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <AdminCard padding="none" className="lg:col-span-2">
        <div className="border-b border-nude/25 px-4 py-3">
          <h2 className="heading text-sm text-ink sm:text-base">{dict["admin.categories.title"][lang]}</h2>
          <p className="text-[10.5px] text-ink-soft">{dict["admin.categories.sub"][lang]}</p>
        </div>
        <ul className="divide-y divide-nude/20">
          {categories.map((category, index) => (
            <li key={category.id} className="flex flex-wrap items-center gap-2 px-3 py-2.5">
              <input
                value={category.icon}
                onChange={(event) => updateCategory(category.id, { icon: event.target.value })}
                aria-label={dict["admin.categories.icon"][lang]}
                className="field w-11 shrink-0 px-1 py-1.5 text-center text-base"
              />
              <div className="grid min-w-0 flex-1 gap-1.5 sm:grid-cols-2">
                <input
                  value={category.name.fr}
                  onChange={(event) =>
                    updateCategory(category.id, { name: { ...category.name, fr: event.target.value } })
                  }
                  aria-label="FR"
                  className="field py-1.5 text-[11.5px]"
                />
                <input
                  value={category.name.ar}
                  dir="rtl"
                  onChange={(event) =>
                    updateCategory(category.id, { name: { ...category.name, ar: event.target.value } })
                  }
                  aria-label="AR"
                  className="field py-1.5 text-[11.5px]"
                />
              </div>
              <span
                dir="ltr"
                className="price-ltr hidden shrink-0 rounded-full bg-blush px-2 py-1 text-[10px] font-bold text-plum sm:inline-block"
              >
                {dict["admin.categories.count"][lang].replace("{n}", String(countFor(category.id)))}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => moveCategory(category.id, -1)}
                  aria-label={dict["admin.categories.move_up"][lang]}
                  className="grid size-7 place-items-center rounded-full bg-blush text-plum disabled:opacity-30"
                >
                  <Icon name="chevronUp" size={13} />
                </button>
                <button
                  type="button"
                  disabled={index === categories.length - 1}
                  onClick={() => moveCategory(category.id, 1)}
                  aria-label={dict["admin.categories.move_down"][lang]}
                  className="grid size-7 place-items-center rounded-full bg-blush text-plum disabled:opacity-30"
                >
                  <Icon name="chevronDown" size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (countFor(category.id) > 0) {
                      notify(
                        dict["admin.categories.delete_blocked"][lang].replace("{n}", String(countFor(category.id))),
                        "error",
                      );
                      return;
                    }
                    setPendingDelete(category.id);
                  }}
                  aria-label={dict["common.delete"][lang]}
                  className="grid size-7 place-items-center rounded-full bg-[#C0392B]/10 text-[#C0392B]"
                >
                  <Icon name="trash" size={13} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </AdminCard>

      <AdminCard>
        <h2 className="heading text-sm text-ink">{dict["admin.categories.add"][lang]}</h2>
        <p className="mt-1 text-[10.5px] text-ink-soft">{dict["admin.categories.sub"][lang]}</p>
        <div className="mt-3 space-y-2.5">
          <label className="block">
            <span className="label">{dict["admin.categories.icon"][lang]}</span>
            <input
              className="field w-16 px-2 py-1.5 text-center text-lg"
              value={draft.icon}
              onChange={(event) => setDraft((prev) => ({ ...prev, icon: event.target.value }))}
            />
          </label>
          <label className="block">
            <span className="label">Nom · FR</span>
            <input
              className="field py-2 text-xs"
              value={draft.fr}
              placeholder="Accessoires"
              onChange={(event) => setDraft((prev) => ({ ...prev, fr: event.target.value }))}
            />
          </label>
          <label className="block">
            <span className="label">Nom · AR</span>
            <input
              className="field py-2 text-xs"
              dir="rtl"
              value={draft.ar}
              placeholder="إكسسوارات"
              onChange={(event) => setDraft((prev) => ({ ...prev, ar: event.target.value }))}
            />
          </label>
          <button type="button" onClick={add} className="btn btn-primary w-full py-2.5 text-xs">
            <Icon name="plus" size={14} />
            {dict["common.add"][lang]}
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-blush/50 p-3">
          <p className="text-[10.5px] leading-relaxed text-ink-soft">
            {categories.length} {dict["admin.tab.categories"][lang].toLowerCase()} ·{" "}
            {products.length} {dict["section.products_count"][lang]}
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {categories.map((category) => (
              <span key={category.id} className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-semibold text-plum">
                {category.icon} {pick(category.name, lang)}
              </span>
            ))}
          </div>
        </div>
      </AdminCard>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={dict["admin.categories.delete_confirm"][lang].replace(
          "{name}",
          pick(categories.find((c) => c.id === pendingDelete)?.name ?? { fr: "", ar: "" }, lang),
        )}
        confirmLabel={dict["common.delete"][lang]}
        cancelLabel={dict["common.cancel"][lang]}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteCategory(pendingDelete);
          setPendingDelete(null);
          notify(dict["admin.content.saved"][lang]);
        }}
      />
    </div>
  );
};
