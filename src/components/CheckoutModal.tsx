import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCartDetails, useStore } from "../store";
import { dict } from "../i18n";
import { pick, withVars } from "../lib/utils";
import { deliveryFeeFor, WILAYAS } from "../data/wilayas";
import type { DeliveryType } from "../types";
import { Icon } from "./Icons";
import { ModalHeader, Overlay, Price } from "./ui";

const normalizePhone = (raw: string) => {
  let value = raw.replace(/[^\d+]/g, "");
  if (value.startsWith("+213")) value = `0${value.slice(4)}`;
  else if (value.startsWith("213")) value = `0${value.slice(3)}`;
  return value;
};

const isValidPhone = (raw: string) => /^0[5-7]\d{8}$/.test(normalizePhone(raw));

export const CheckoutModal = () => {
  const { checkoutOpen, setCheckoutOpen, lang, addOrder, lastOrderCode, settings } = useStore();
  const { lines, subtotal, count } = useCartDetails();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    wilaya: "",
    commune: "",
    address: "",
    notes: "",
    deliveryType: "home" as DeliveryType,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedTotal, setPlacedTotal] = useState(0);

  const deliveryFee = useMemo(
    () => deliveryFeeFor(form.wilaya ? Number(form.wilaya) : null, form.deliveryType),
    [form.wilaya, form.deliveryType],
  );
  const total = subtotal + (form.wilaya ? deliveryFee : 0);

  const close = () => {
    setCheckoutOpen(false);
    window.setTimeout(() => {
      setSuccess(false);
      setErrors({});
      setSubmitting(false);
    }, 250);
  };

  const set = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = dict["common.required"][lang];
    if (!isValidPhone(form.phone)) next.phone = dict["checkout.invalidPhone"][lang];
    if (!form.wilaya) next.wilaya = dict["checkout.wilaya_select"][lang];
    if (form.commune.trim().length < 2) next.commune = dict["common.required"][lang];
    if (form.deliveryType === "home" && form.address.trim().length < 4) next.address = dict["common.required"][lang];
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate() || lines.length === 0) return;
    setSubmitting(true);
    setPlacedTotal(total);
    addOrder({
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        wilayaCode: Number(form.wilaya),
        commune: form.commune.trim(),
        address: form.address.trim(),
        deliveryType: form.deliveryType,
        notes: form.notes.trim(),
      },
      items: lines.map((line) => ({
        productId: line.productId,
        name: line.product.name,
        shadeName: line.shade.name,
        shadeHex: line.shade.hex,
        image: line.shade.image,
        price: line.product.price,
        qty: line.qty,
      })),
      subtotal,
      deliveryFee: form.wilaya ? deliveryFee : 0,
      total: subtotal + (form.wilaya ? deliveryFee : 0),
      status: "pending",
    });
    window.setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
    }, 450);
  };

  return (
    <Overlay open={checkoutOpen} onClose={close} labelledBy="checkout-title">
      <ModalHeader
        id="checkout-title"
        title={dict["checkout.title"][lang]}
        subtitle={dict["checkout.sub"][lang]}
        onClose={close}
      />

      {success ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-6 py-10 text-center">
          <div
            className="grid size-16 animate-pop place-items-center rounded-full text-white"
            style={{ backgroundImage: "linear-gradient(135deg,#7E1F86,#D95FA2)" }}
          >
            <Icon name="check" size={30} strokeWidth={2.6} />
          </div>
          <h3 className="heading text-xl text-ink">{dict["checkout.success_title"][lang]}</h3>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
            {withVars(dict["checkout.success_text"][lang], { name: form.name.split(" ")[0] || form.name })}
          </p>
          <div className="w-full max-w-xs rounded-2xl border border-nude/40 bg-white p-4">
            <p className="text-[10px] font-bold tracking-[0.16em] text-ink-soft uppercase">
              {dict["checkout.order_code"][lang]}
            </p>
            <p dir="ltr" className="price-ltr mt-1 text-lg font-extrabold text-plum">
              {lastOrderCode}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-nude/30 pt-3 text-xs text-ink-soft">
              <span>{dict["cart.total"][lang]}</span>
              <Price value={placedTotal} className="text-sm font-bold text-ink" />
            </div>
          </div>
          <div className="flex w-full max-w-xs flex-col gap-2">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                close();
                navigate("/");
              }}
            >
              {dict["checkout.back"][lang]}
            </button>
            <button
              type="button"
              className="btn btn-outline w-full"
              onClick={() => {
                close();
                navigate("/admin");
              }}
            >
              <Icon name="chart" size={15} />
              {dict["checkout.seeAdmin"][lang]}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="mb-4 flex items-center gap-2 rounded-2xl border border-plum/15 bg-blush/60 px-3 py-2.5 text-[11px] font-medium text-plum">
              <Icon name="shield" size={15} />
              {dict["checkout.cod"][lang]}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="co-name">
                  {dict["checkout.name"][lang]}
                </label>
                <input
                  id="co-name"
                  className="field"
                  value={form.name}
                  onChange={(event) => set("name", event.target.value)}
                  placeholder="Amine Benali"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name ? <p className="mt-1 text-[11px] font-medium text-[#C0392B]">{errors.name}</p> : null}
              </div>

              <div>
                <label className="label" htmlFor="co-phone">
                  {dict["checkout.phone"][lang]}
                </label>
                <input
                  id="co-phone"
                  className="field"
                  dir="ltr"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(event) => set("phone", event.target.value)}
                  placeholder="0555 12 34 56"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone ? <p className="mt-1 text-[11px] font-medium text-[#C0392B]">{errors.phone}</p> : null}
              </div>

              <div>
                <label className="label" htmlFor="co-wilaya">
                  {dict["checkout.wilaya"][lang]}
                </label>
                <select
                  id="co-wilaya"
                  className="field"
                  value={form.wilaya}
                  onChange={(event) => set("wilaya", event.target.value)}
                  aria-invalid={Boolean(errors.wilaya)}
                >
                  <option value="">{dict["checkout.wilaya_select"][lang]}</option>
                  {WILAYAS.map((wilaya) => (
                    <option key={wilaya.code} value={wilaya.code}>
                      {String(wilaya.code).padStart(2, "0")} — {lang === "ar" ? wilaya.ar : wilaya.fr}
                    </option>
                  ))}
                </select>
                {errors.wilaya ? <p className="mt-1 text-[11px] font-medium text-[#C0392B]">{errors.wilaya}</p> : null}
              </div>

              <div>
                <label className="label" htmlFor="co-commune">
                  {dict["checkout.commune"][lang]}
                </label>
                <input
                  id="co-commune"
                  className="field"
                  value={form.commune}
                  onChange={(event) => set("commune", event.target.value)}
                  placeholder="Oued Djer"
                  aria-invalid={Boolean(errors.commune)}
                />
                {errors.commune ? <p className="mt-1 text-[11px] font-medium text-[#C0392B]">{errors.commune}</p> : null}
              </div>

              <div>
                <label className="label">
                  {dict["checkout.deliveryType"][lang]}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["home", "desk"] as DeliveryType[]).map((type) => {
                    const active = form.deliveryType === type;
                    const fee = deliveryFeeFor(form.wilaya ? Number(form.wilaya) : null, type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, deliveryType: type }))}
                        aria-pressed={active}
                        className={`rounded-2xl border px-2 py-2 text-center transition ${
                          active ? "border-plum bg-blush/70 text-plum" : "border-nude/50 bg-white text-ink-soft hover:border-plum/40"
                        }`}
                      >
                        <span className="block text-[11.5px] font-bold">
                          {dict[type === "home" ? "checkout.home" : "checkout.desk"][lang]}
                        </span>
                        <Price value={fee} className="mt-0.5 text-[10px] opacity-80" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {form.deliveryType === "home" ? (
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="co-address">
                    {dict["checkout.address"][lang]}
                  </label>
                  <input
                    id="co-address"
                    className="field"
                    value={form.address}
                    onChange={(event) => set("address", event.target.value)}
                    placeholder="Cité 200 logements, Bât B, N° 12"
                    aria-invalid={Boolean(errors.address)}
                  />
                  {errors.address ? <p className="mt-1 text-[11px] font-medium text-[#C0392B]">{errors.address}</p> : null}
                </div>
              ) : null}

              <div className="sm:col-span-2">
                <label className="label" htmlFor="co-notes">
                  {dict["checkout.notes"][lang]} ({dict["common.optional"][lang]})
                </label>
                <input
                  id="co-notes"
                  className="field"
                  value={form.notes}
                  onChange={(event) => set("notes", event.target.value)}
                  placeholder="Appeler après 18h…"
                />
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-nude/30 bg-white p-4">
              <p className="mb-2 flex items-center justify-between text-xs font-bold text-ink">
                <span>{dict["checkout.summary"][lang]}</span>
                <span dir="ltr" className="price-ltr text-ink-soft">
                  {count} {dict["cart.items"][lang]}
                </span>
              </p>
              <ul className="divide-y divide-nude/20">
                {lines.map((line) => (
                  <li key={`${line.productId}-${line.shadeId}`} className="flex items-center gap-2.5 py-2">
                    <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-blush">
                      <img src={line.shade.image} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-ink">{pick(line.product.name, lang)}</p>
                      <p className="flex items-center gap-1 text-[10.5px] text-ink-soft">
                        <span className="size-2 rounded-full" style={{ background: line.shade.hex }} />
                        {pick(line.shade.name, lang)} · ×{line.qty}
                      </p>
                    </div>
                    <Price value={line.lineTotal} className="text-[11.5px] font-bold text-ink" />
                  </li>
                ))}
              </ul>
              <div className="mt-2 space-y-1.5 border-t border-nude/25 pt-2.5 text-[11.5px]">
                <div className="flex justify-between text-ink-soft">
                  <span>{dict["cart.subtotal"][lang]}</span>
                  <Price value={subtotal} className="font-semibold text-ink" />
                </div>
                <div className="flex justify-between text-ink-soft">
                  <span>{dict["checkout.delivery_fee"][lang]}</span>
                  {form.wilaya ? (
                    <Price value={deliveryFee} className="font-semibold text-ink" />
                  ) : (
                    <span className="text-[10.5px]">{dict["checkout.wilaya_select"][lang]}</span>
                  )}
                </div>
                <div className="flex justify-between border-t border-nude/25 pt-2 text-sm">
                  <span className="font-bold text-ink">{dict["cart.total"][lang]}</span>
                  <Price value={total} className="text-base font-extrabold text-plum" />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-nude/25 bg-white px-5 py-3.5">
            <button type="submit" className="btn btn-primary w-full" disabled={submitting || lines.length === 0}>
              {submitting ? (
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : (
                <Icon name="check" size={17} />
              )}
              {dict["checkout.submit"][lang]}
            </button>
            <p className="mt-2 text-center text-[10px] text-ink-soft">
              {pick(settings.deliveryMessage, lang)}
            </p>
          </div>
        </form>
      )}
    </Overlay>
  );
};
