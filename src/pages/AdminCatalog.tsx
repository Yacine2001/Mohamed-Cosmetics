import { useMemo, useState } from "react";
import { useStore } from "../store";
import { dict } from "../i18n";
import { discountPercent, fileToCompressedDataUrl, pick, uid } from "../lib/utils";
import type { Localized, Product, Shade } from "../types";
import { Icon } from "../components/Icons";
import { ModalHeader, Overlay, Price, StockPill } from "../components/ui";
import { AdminCard, ConfirmDialog, Field, LocalizedField } from "../components/admin/parts";

type Notify = (text: string, tone?: "success" | "error") => void;

const emptyProduct = (categoryId: string): Omit<Product, "id" | "createdAt"> => ({
  name: { fr: "", ar: "" },
  description: { fr: "", ar: "" },
  categoryId,
  price: 0,
  oldPrice: undefined,
  stock: "in",
  shades: [],
  images: [],
  featured: false,
});

export const AdminCatalog = ({ notify }: { notify: Notify }) => {
  const { products, categories, lang, deleteProduct } = useStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ product?: Product } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return products;
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) => p.name.fr.toLowerCase().includes(q) || p.name.ar.includes(q),
    );
  }, [products, query]);

  return (
    <div className="space-y-4">
      <AdminCard padding="sm">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1">
            <Icon
              name="search"
              size={16}
              className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-ink-soft"
            />
            <input
              className="field py-2 ps-9 text-xs"
              placeholder={dict["admin.catalog.search"][lang]}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <span className="rounded-full bg-blush px-3 py-2 text-[11px] font-semibold text-plum">
            {dict["admin.catalog.count"][lang].replace("{n}", String(products.length))}
          </span>
          <button
            type="button"
            className="btn btn-primary px-3 py-2 text-[11px]"
            onClick={() => setEditing({})}
          >
            <Icon name="plus" size={14} />
            {dict["admin.catalog.add"][lang]}
          </button>
        </div>
      </AdminCard>

      <AdminCard padding="none">
        <ul className="divide-y divide-nude/20">
          {filtered.map((product) => {
            const category = categories.find((c) => c.id === product.categoryId);
            const discount = discountPercent(product.price, product.oldPrice);
            return (
              <li key={product.id} className="flex flex-wrap items-center gap-3 px-3 py-3 sm:px-4">
                <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-blush">
                  <img
                    src={product.shades[0]?.image || product.images[0]}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-ink">{product.name.fr}</p>
                  <p className="truncate text-[11px] text-ink-soft">{product.name.ar}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-blush px-2 py-0.5 text-[9.5px] font-bold text-plum">
                      {category ? pick(category.name, lang) : "—"}
                    </span>
                    <span className="text-[9.5px] text-ink-soft">
                      {product.shades.length} {dict["product.shades"][lang]} · {product.images.length} img
                    </span>
                    <StockPill
                      stock={product.stock}
                      labels={[
                        dict["admin.catalog.stock.in"][lang],
                        dict["admin.catalog.stock.low"][lang],
                        dict["admin.catalog.stock.out"][lang],
                      ]}
                    />
                  </div>
                </div>
                <div className="text-end">
                  <Price value={product.price} className="text-[12.5px] font-extrabold text-ink" />
                  {product.oldPrice ? (
                    <Price value={product.oldPrice} className="block text-[10px] text-ink-soft line-through" />
                  ) : null}
                  {discount ? (
                    <span className="text-[9.5px] font-bold text-[#1F7A52]">−{discount}%</span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setEditing({ product })}
                    aria-label={dict["common.edit"][lang]}
                    className="grid size-8 place-items-center rounded-full bg-blush text-plum transition hover:bg-plum hover:text-white"
                  >
                    <Icon name="pencil" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(product)}
                    aria-label={dict["common.delete"][lang]}
                    className="grid size-8 place-items-center rounded-full bg-[#C0392B]/10 text-[#C0392B] transition hover:bg-[#C0392B] hover:text-white"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        {filtered.length === 0 ? (
          <p className="px-4 py-10 text-center text-xs text-ink-soft">{dict["admin.table.empty"][lang]}</p>
        ) : null}
      </AdminCard>

      {editing ? (
        <ProductEditor
          product={editing.product}
          notify={notify}
          onClose={() => setEditing(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={dict["admin.catalog.delete_confirm"][lang].replace("{name}", pendingDelete?.name.fr ?? "")}
        confirmLabel={dict["common.delete"][lang]}
        cancelLabel={dict["common.cancel"][lang]}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteProduct(pendingDelete.id);
          setPendingDelete(null);
          notify(dict["admin.content.saved"][lang]);
        }}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */

const ProductEditor = ({
  product,
  notify,
  onClose,
}: {
  product?: Product;
  notify: Notify;
  onClose: () => void;
}) => {
  const { categories, lang, addProduct, updateProduct } = useStore();
  const [draft, setDraft] = useState<Omit<Product, "id" | "createdAt">>(
    product ?? emptyProduct(categories[0]?.id ?? ""),
  );
  const [imageUrl, setImageUrl] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const patch = (value: Partial<Omit<Product, "id" | "createdAt">>) =>
    setDraft((prev) => ({ ...prev, ...value }));

  const addImage = (url: string) => {
    if (!url) return;
    setDraft((prev) => ({ ...prev, images: [...prev.images, url] }));
  };

  const onUpload = async (file: File | null) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      addImage(dataUrl);
    } catch {
      notify("Upload error", "error");
    } finally {
      setBusy(false);
    }
  };

  const addShade = () => {
    const shade: Shade = {
      id: uid("shade"),
      name: { fr: "Nouvelle teinte", ar: "درجة جديدة" },
      hex: "#D95FA2",
      image: draft.images[0] ?? "",
    };
    patch({ shades: [...draft.shades, shade] });
  };

  const updateShade = (id: string, value: Partial<Shade>) =>
    patch({ shades: draft.shades.map((shade) => (shade.id === id ? { ...shade, ...value } : shade)) });

  const removeShade = (id: string) => patch({ shades: draft.shades.filter((shade) => shade.id !== id) });

  const removeImage = (url: string) =>
    setDraft((prev) => ({
      ...prev,
      images: prev.images.filter((image) => image !== url),
      shades: prev.shades.map((shade) =>
        shade.image === url ? { ...shade, image: prev.images.find((image) => image !== url) ?? "" } : shade,
      ),
    }));

  const save = () => {
    const next: Record<string, string> = {};
    if (!draft.name.fr.trim()) next.name = dict["common.required"][lang];
    if (!draft.price || draft.price <= 0) next.price = dict["common.required"][lang];
    if (!draft.categoryId) next.category = dict["common.required"][lang];
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = {
      ...draft,
      price: Math.round(draft.price),
      oldPrice: draft.oldPrice && draft.oldPrice > draft.price ? Math.round(draft.oldPrice) : undefined,
      images: draft.images,
      shades: draft.shades.map((shade) => ({
        ...shade,
        image: shade.image || draft.images[0] || "",
      })),
    };

    if (product) updateProduct(product.id, payload);
    else addProduct(payload);
    notify(dict["admin.content.saved"][lang]);
    onClose();
  };

  const gallery = draft.images;

  return (
    <Overlay open onClose={onClose} labelledBy="product-editor">
      <ModalHeader
        id="product-editor"
        title={product ? dict["admin.catalog.edit"][lang] : dict["admin.catalog.add"][lang]}
        subtitle={dict["admin.catalog.images_hint"][lang]}
        onClose={onClose}
      />
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="space-y-4">
          <LocalizedField
            label={dict["admin.catalog.name_fr"][lang].replace(" (FR)", "")}
            value={draft.name}
            onChange={(name: Localized) => patch({ name })}
            lang={lang}
          />
          {errors.name ? <p className="text-[11px] text-[#C0392B]">{errors.name}</p> : null}

          <LocalizedField
            label={dict["product.description"][lang]}
            value={draft.description}
            onChange={(description: Localized) => patch({ description })}
            lang={lang}
            multiline
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">{dict["admin.catalog.category"][lang]}</span>
              <select
                className="field"
                value={draft.categoryId}
                onChange={(event) => patch({ categoryId: event.target.value })}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {pick(category.name, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label">{dict["admin.catalog.stock"][lang]}</span>
              <select
                className="field"
                value={draft.stock}
                onChange={(event) => patch({ stock: event.target.value as Product["stock"] })}
              >
                <option value="in">{dict["admin.catalog.stock.in"][lang]}</option>
                <option value="low">{dict["admin.catalog.stock.low"][lang]}</option>
                <option value="out">{dict["admin.catalog.stock.out"][lang]}</option>
              </select>
            </label>
            <Field
              label={dict["admin.catalog.price"][lang]}
              type="number"
              value={draft.price || ""}
              onChange={(value) => patch({ price: Number(value) })}
              error={errors.price}
            />
            <Field
              label={dict["admin.catalog.oldPrice"][lang]}
              type="number"
              value={draft.oldPrice ?? ""}
              onChange={(value) => patch({ oldPrice: value ? Number(value) : undefined })}
              hint={
                draft.oldPrice && draft.oldPrice > draft.price
                  ? `${dict["admin.catalog.discount"][lang]}: −${discountPercent(draft.price, draft.oldPrice)}%`
                  : undefined
              }
            />
          </div>

          <label className="flex items-center gap-2 rounded-xl bg-blush/50 px-3 py-2 text-[11.5px] font-semibold text-plum">
            <input
              type="checkbox"
              checked={Boolean(draft.featured)}
              onChange={(event) => patch({ featured: event.target.checked })}
              className="size-4 accent-[#7E1F86]"
            />
            {dict["admin.catalog.featured"][lang]}
          </label>

          {/* Images */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label mb-0">{dict["admin.catalog.images"][lang]}</span>
              <span className="text-[10px] text-ink-soft">{gallery.length} image(s)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {gallery.map((image) => (
                <div key={image} className="group relative size-16 overflow-hidden rounded-xl border border-nude/40">
                  <img src={image} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(image)}
                    aria-label={dict["common.delete"][lang]}
                    className="absolute inset-x-0 bottom-0 bg-[#C0392B]/85 py-0.5 text-[9px] font-bold text-white opacity-0 transition group-hover:opacity-100"
                  >
                    {dict["common.delete"][lang]}
                  </button>
                </div>
              ))}
              <label className="grid size-16 cursor-pointer place-items-center rounded-xl border border-dashed border-plum/40 bg-blush/40 text-plum transition hover:bg-blush">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => void onUpload(event.target.files?.[0] ?? null)}
                />
                {busy ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-plum/30 border-t-plum" />
                ) : (
                  <Icon name="upload" size={18} />
                )}
              </label>
            </div>
            <div className="mt-2 flex gap-2">
              <input
                className="field py-2 text-xs"
                placeholder={dict["admin.catalog.image_url"][lang]}
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline shrink-0 px-3 py-2 text-[11px]"
                onClick={() => {
                  addImage(imageUrl.trim());
                  setImageUrl("");
                }}
              >
                <Icon name="plus" size={14} />
                {dict["common.add"][lang]}
              </button>
            </div>
          </div>

          {/* Shades */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="label mb-0">{dict["admin.catalog.shades"][lang]}</span>
              <button
                type="button"
                onClick={addShade}
                className="inline-flex items-center gap-1 rounded-full bg-plum px-2.5 py-1 text-[10px] font-bold text-white"
              >
                <Icon name="plus" size={12} />
                {dict["admin.catalog.add_shade"][lang]}
              </button>
            </div>
            <p className="mb-2 text-[10.5px] text-ink-soft">{dict["admin.catalog.shades_hint"][lang]}</p>
            {draft.shades.length === 0 ? (
              <p className="rounded-xl border border-dashed border-nude/60 px-3 py-4 text-center text-[11px] text-ink-soft">
                {dict["admin.catalog.no_shades"][lang]}
              </p>
            ) : (
              <ul className="space-y-2">
                {draft.shades.map((shade) => (
                  <li key={shade.id} className="rounded-xl border border-nude/30 bg-blush/20 p-2.5">
                    <div className="flex items-start gap-2">
                      <label className="relative mt-5 size-8 shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-black/10">
                        <span className="block size-full" style={{ background: shade.hex }} />
                        <input
                          type="color"
                          value={shade.hex}
                          onChange={(event) => updateShade(shade.id, { hex: event.target.value })}
                          className="absolute inset-0 cursor-pointer opacity-0"
                          aria-label={dict["admin.catalog.shade_hex"][lang]}
                        />
                      </label>
                      <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
                        <input
                          className="field py-1.5 text-[11px]"
                          value={shade.name.fr}
                          placeholder={dict["admin.catalog.shade_name_fr"][lang]}
                          onChange={(event) =>
                            updateShade(shade.id, { name: { ...shade.name, fr: event.target.value } })
                          }
                        />
                        <input
                          className="field py-1.5 text-[11px]"
                          dir="rtl"
                          value={shade.name.ar}
                          placeholder={dict["admin.catalog.shade_name_ar"][lang]}
                          onChange={(event) =>
                            updateShade(shade.id, { name: { ...shade.name, ar: event.target.value } })
                          }
                        />
                        <select
                          className="field py-1.5 text-[11px] sm:col-span-2"
                          value={shade.image}
                          onChange={(event) => updateShade(shade.id, { image: event.target.value })}
                        >
                          <option value="">{dict["admin.catalog.shade_image"][lang]}</option>
                          {gallery.map((image) => (
                            <option key={image} value={image}>
                              {image.startsWith("data:") ? "upload…" : image.split("/").pop()}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeShade(shade.id)}
                        aria-label={dict["common.delete"][lang]}
                        className="mt-5 grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#C0392B]"
                      >
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                    {shade.image ? (
                      <div className="mt-2 flex items-center gap-2 rounded-lg bg-white/70 p-1.5">
                        <img src={shade.image} alt="" className="size-9 rounded object-cover" />
                        <span className="truncate text-[10px] text-ink-soft">
                          {shade.image.startsWith("data:") ? "image uploadée" : shade.image.split("/").pop()}
                        </span>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-nude/25 bg-white px-5 py-3">
        <button type="button" onClick={onClose} className="btn btn-ghost text-xs">
          {dict["common.cancel"][lang]}
        </button>
        <button type="button" onClick={save} className="btn btn-primary px-5 py-2.5 text-xs">
          <Icon name="check" size={15} />
          {dict["common.save"][lang]}
        </button>
      </div>
    </Overlay>
  );
};
