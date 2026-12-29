import { useNavigate } from "react-router-dom";
import { useCartDetails, useStore } from "../store";
import { dict } from "../i18n";
import { pick } from "../lib/utils";
import { Icon } from "./Icons";
import { EmptyState, ModalHeader, Overlay, Price, QtyStepper } from "./ui";

export const CartDrawer = () => {
  const { cartOpen, setCartOpen, lang, setQty, removeLine, setCheckoutOpen, settings } = useStore();
  const { lines, count, subtotal } = useCartDetails();
  const navigate = useNavigate();

  const close = () => setCartOpen(false);

  return (
    <Overlay open={cartOpen} onClose={close} side="drawer" labelledBy="cart-title">
      <ModalHeader
        id="cart-title"
        title={`${dict["cart.title"][lang]}${count ? ` · ${count}` : ""}`}
        subtitle={pick(settings.deliveryMessage, lang)}
        onClose={close}
      />

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {lines.length === 0 ? (
          <EmptyState
            icon="bag"
            title={dict["cart.empty"][lang]}
            text={dict["cart.empty_sub"][lang]}
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  close();
                  navigate("/");
                }}
              >
                {dict["cart.empty_cta"][lang]}
              </button>
            }
          />
        ) : (
          <ul className="space-y-3">
            {lines.map((line) => (
              <li
                key={`${line.productId}-${line.shadeId}`}
                className="flex gap-3 rounded-2xl border border-nude/25 bg-white p-2.5"
              >
                <div className="size-[68px] shrink-0 overflow-hidden rounded-xl bg-blush">
                  <img src={line.shade.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <p className="line-clamp-2 text-xs font-semibold text-ink">{pick(line.product.name, lang)}</p>
                    <button
                      type="button"
                      onClick={() => removeLine(line.productId, line.shadeId)}
                      aria-label={dict["cart.remove"][lang]}
                      className="shrink-0 text-ink-soft/60 transition hover:text-[#C0392B]"
                    >
                      <Icon name="x" size={14} />
                    </button>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-soft">
                    <span className="size-2.5 rounded-full ring-1 ring-black/10" style={{ background: line.shade.hex }} />
                    {pick(line.shade.name, lang)}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <QtyStepper
                      value={line.qty}
                      onChange={(qty) => setQty(line.productId, line.shadeId, qty)}
                      compact
                      min={0}
                    />
                    <Price value={line.lineTotal} className="text-sm font-extrabold text-plum" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {lines.length > 0 ? (
        <div className="border-t border-nude/25 bg-white px-5 py-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-soft">{dict["cart.subtotal"][lang]}</span>
            <Price value={subtotal} className="text-base font-extrabold text-ink" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="truck" size={13} className="text-plum" />
              {dict["cart.delivery"][lang]}
            </span>
            <span>{dict["cart.delivery_calc"][lang]}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary mt-3.5 w-full"
            onClick={() => {
              close();
              setCheckoutOpen(true);
            }}
          >
            <Icon name="truck" size={17} />
            {dict["cart.checkout"][lang]}
          </button>
          <button type="button" onClick={close} className="mt-2 w-full text-center text-xs font-semibold text-ink-soft hover:text-plum">
            {dict["cart.continue"][lang]}
          </button>
          <p className="mt-2 text-center text-[10px] text-ink-soft/80">{dict["checkout.cod"][lang]}</p>
        </div>
      ) : null}
    </Overlay>
  );
};
