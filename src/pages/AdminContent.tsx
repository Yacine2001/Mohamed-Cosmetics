import { useState } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { fileToCompressedDataUrl, pick } from "../lib/utils";
import type { Banner, Localized, Settings } from "../types";
import { Icon } from "../components/Icons";
import { AdminCard, ConfirmDialog, Field, LocalizedField } from "../components/admin/parts";

type Notify = (text: string, tone?: "success" | "error") => void;

export const AdminContent = ({ notify }: { notify: Notify }) => {
  const { settings, setSettings, banners, lang, updateBanner, deleteBanner, moveBanner, addBanner } = useStore();
  const [draft, setDraft] = useState<Settings>(settings);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const patch = (value: Partial<Settings>) => setDraft((prev) => ({ ...prev, ...value }));
  const patchLocalized = (key: "announcement" | "tagline" | "deliveryMessage" | "hours", value: Localized) =>
    patch({ [key]: value } as Partial<Settings>);

  const save = () => {
    setSettings(draft);
    notify(dict["admin.content.saved"][lang]);
  };

  return (
    <div className="grid gap-4 xl:grid-cols-3">
      <div className="space-y-4 xl:col-span-2">
        <AdminCard>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="heading text-sm text-ink sm:text-base">{dict["admin.content.title"][lang]}</h2>
              <p className="text-[10.5px] text-ink-soft">{dict["admin.content.sub"][lang]}</p>
            </div>
            <button type="button" onClick={save} className="btn btn-primary px-3 py-2 text-[11px]">
              <Icon name="check" size={14} />
              {dict["common.save"][lang]}
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <LocalizedField
                label={dict["admin.content.announcement"][lang]}
                value={draft.announcement}
                onChange={(value) => patchLocalized("announcement", value)}
                lang={lang}
              />
            </div>
            <div>
              <LocalizedField
                label={dict["admin.content.tagline"][lang]}
                value={draft.tagline}
                onChange={(value) => patchLocalized("tagline", value)}
                lang={lang}
              />
            </div>
            <div>
              <LocalizedField
                label={dict["admin.content.delivery"][lang]}
                value={draft.deliveryMessage}
                onChange={(value) => patchLocalized("deliveryMessage", value)}
                lang={lang}
              />
            </div>
            <div>
              <LocalizedField
                label={dict["admin.content.hours"][lang]}
                value={draft.hours}
                onChange={(value) => patchLocalized("hours", value)}
                lang={lang}
              />
            </div>
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="heading mb-3 text-sm text-ink sm:text-base">{dict["admin.content.social"][lang]}</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Field
              label={dict["admin.content.instagram"][lang]}
              value={draft.instagram}
              onChange={(value) => patch({ instagram: value })}
            />
            <Field
              label={dict["admin.content.facebook"][lang]}
              value={draft.facebook}
              onChange={(value) => patch({ facebook: value })}
            />
            <div className="sm:col-span-2">
              <Field
                label={dict["admin.content.maps"][lang]}
                value={draft.maps}
                onChange={(value) => patch({ maps: value })}
              />
            </div>
            <Field
              label={dict["admin.content.phone"][lang]}
              value={draft.phone}
              onChange={(value) => patch({ phone: value })}
            />
            <Field
              label={dict["admin.content.email"][lang]}
              value={draft.email}
              onChange={(value) => patch({ email: value })}
            />
          </div>
          <button type="button" onClick={save} className="btn btn-primary mt-3 px-4 py-2 text-[11px]">
            <Icon name="check" size={14} />
            {dict["common.save"][lang]}
          </button>
        </AdminCard>
      </div>

      <AdminCard className="xl:col-span-1">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="heading text-sm text-ink sm:text-base">{dict["admin.content.banners"][lang]}</h2>
            <p className="text-[10.5px] text-ink-soft">{dict["admin.content.banners_hint"][lang]}</p>
          </div>
          <button
            type="button"
            onClick={() => addBanner()}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-plum px-2.5 py-1.5 text-[10px] font-bold text-white"
          >
            <Icon name="plus" size={12} />
            {dict["admin.content.add_banner"][lang]}
          </button>
        </div>

        <ul className="space-y-2.5">
          {banners.map((banner, index) => (
            <li key={banner.id} className="rounded-2xl border border-nude/30 bg-white">
              <div className="flex items-center gap-2 p-2">
                <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-blush">
                  <img src={banner.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-ink">{pick(banner.title, lang)}</p>
                  <p className="truncate text-[10px] text-ink-soft">{pick(banner.eyebrow, lang)}</p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveBanner(banner.id, -1)}
                    aria-label={dict["admin.categories.move_up"][lang]}
                    className="grid size-6 place-items-center rounded-full bg-blush text-plum disabled:opacity-30"
                  >
                    <Icon name="chevronUp" size={12} />
                  </button>
                  <button
                    type="button"
                    disabled={index === banners.length - 1}
                    onClick={() => moveBanner(banner.id, 1)}
                    aria-label={dict["admin.categories.move_down"][lang]}
                    className="grid size-6 place-items-center rounded-full bg-blush text-plum disabled:opacity-30"
                  >
                    <Icon name="chevronDown" size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(banner.id)}
                    aria-label={dict["common.delete"][lang]}
                    className="grid size-6 place-items-center rounded-full bg-[#C0392B]/10 text-[#C0392B]"
                  >
                    <Icon name="trash" size={12} />
                  </button>
                </div>
              </div>

              <details className="group">
                <summary className="cursor-pointer list-none border-t border-nude/20 px-2.5 py-1.5 text-[10px] font-bold text-plum">
                  {dict["common.edit"][lang]} ▾
                </summary>
                <div className="space-y-2.5 px-2.5 pb-2.5">
                  <LocalizedField
                    label={dict["admin.content.eyebrow"][lang]}
                    value={banner.eyebrow}
                    onChange={(eyebrow) => updateBanner(banner.id, { eyebrow })}
                    lang={lang}
                  />
                  <LocalizedField
                    label={dict["admin.content.title"][lang]}
                    value={banner.title}
                    onChange={(title) => updateBanner(banner.id, { title })}
                    lang={lang}
                  />
                  <LocalizedField
                    label={dict["admin.content.subtitle"][lang]}
                    value={banner.subtitle}
                    onChange={(subtitle) => updateBanner(banner.id, { subtitle })}
                    lang={lang}
                    multiline
                  />
                  <LocalizedField
                    label={dict["admin.content.cta"][lang]}
                    value={banner.cta}
                    onChange={(cta) => updateBanner(banner.id, { cta })}
                    lang={lang}
                  />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Field
                      label={dict["admin.content.link"][lang]}
                      value={banner.link}
                      onChange={(link) => updateBanner(banner.id, { link })}
                    />
                    <label className="block">
                      <span className="label">{dict["admin.content.theme"][lang]}</span>
                      <select
                        className="field py-2 text-[11px]"
                        value={banner.theme}
                        onChange={(event) => updateBanner(banner.id, { theme: event.target.value as Banner["theme"] })}
                      >
                        <option value="plum">{dict["admin.content.theme.plum"][lang]}</option>
                        <option value="rose">{dict["admin.content.theme.rose"][lang]}</option>
                        <option value="nude">{dict["admin.content.theme.nude"][lang]}</option>
                      </select>
                    </label>
                  </div>
                  <div>
                    <span className="label">{dict["admin.content.banner_image"][lang]}</span>
                    <div className="flex gap-2">
                      <input
                        className="field py-2 text-[11px]"
                        value={banner.image}
                        onChange={(event) => updateBanner(banner.id, { image: event.target.value })}
                      />
                      <label className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-dashed border-plum/40 text-plum">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            try {
                              const dataUrl = await fileToCompressedDataUrl(file, 1200);
                              updateBanner(banner.id, { image: dataUrl });
                            } catch {
                              notify("Upload error", "error");
                            }
                          }}
                        />
                        <Icon name="upload" size={15} />
                      </label>
                    </div>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline mt-3 w-full py-2 text-[11px]"
        >
          <Icon name="external" size={14} />
          {dict["admin.content.preview"][lang]}
        </a>
      </AdminCard>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={dict["admin.content.delete_banner"][lang]}
        confirmLabel={dict["common.delete"][lang]}
        cancelLabel={dict["common.cancel"][lang]}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteBanner(pendingDelete);
          setPendingDelete(null);
          notify(dict["admin.content.saved"][lang]);
        }}
      />
    </div>
  );
};
