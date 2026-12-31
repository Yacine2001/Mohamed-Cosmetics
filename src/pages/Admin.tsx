import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../store";
import { dict } from "../i18n";
import { formatDateTime, pick, startOfMonth, toDateInput, downloadCsv, withVars } from "../lib/utils";
import {
  computeKpis,
  formatRangeLabel,
  growth,
  ordersInRange,
  resolveRange,
  statusTone,
  type DateFilterKind,
} from "../lib/analytics";
import { getWilaya } from "../data/wilayas";
import type { Order, OrderStatus } from "../types";
import { Icon } from "../components/Icons";
import { BrandMark } from "../components/BrandMark";
import { LangSwitcher } from "../components/Header";
import { ModalHeader, Overlay, Price } from "../components/ui";
import { AdminCard, ConfirmDialog, TrendBadge } from "../components/admin/parts";
import { AdminCatalog } from "./AdminCatalog";
import { AdminCategories } from "./AdminCategories";
import { AdminContent } from "./AdminContent";

type Tab = "orders" | "catalog" | "categories" | "content";

const FILTERS: Array<{ key: DateFilterKind; label: keyof typeof dict }> = [
  { key: "today", label: "admin.filter.today" },
  { key: "yesterday", label: "admin.filter.yesterday" },
  { key: "7d", label: "admin.filter.7d" },
  { key: "month", label: "admin.filter.month" },
  { key: "custom", label: "admin.filter.custom" },
];

export const Admin = () => {
  const { lang, orders, notify, resetDemo, settings } = useStore();
  const [tab, setTab] = useState<Tab>("orders");
  const [resetOpen, setResetOpen] = useState(false);

  const tabs: Array<{ key: Tab; label: keyof typeof dict; icon: "chart" | "package" | "layers" | "sparkles" }> = [
    { key: "orders", label: "admin.tab.orders", icon: "chart" },
    { key: "catalog", label: "admin.tab.catalog", icon: "package" },
    { key: "categories", label: "admin.tab.categories", icon: "layers" },
    { key: "content", label: "admin.tab.content", icon: "sparkles" },
  ];

  const pending = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="min-h-screen bg-[#f8f1f6]">
      <header className="sticky top-0 z-40 border-b border-nude/30 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-10 w-auto sm:h-11" />
            <div>
              <p className="heading text-sm leading-tight font-semibold text-ink sm:text-base">
                {pick(settings.brandName, lang)}
              </p>
              <p className="text-[10.5px] text-ink-soft">
                {dict["admin.title"][lang]} · {dict["admin.sub"][lang]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LangSwitcher compact />
            <Link to="/" className="btn btn-outline px-3 py-2 text-[11px]">
              <Icon name="external" size={14} />
              <span className="hidden sm:inline">{dict["admin.storefront"][lang]}</span>
            </Link>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="btn btn-ghost px-2.5 py-2 text-[11px]"
              title={dict["admin.reset"][lang]}
            >
              <Icon name="refresh" size={15} />
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="no-scrollbar -mb-px flex gap-1 overflow-x-auto">
            {tabs.map((item) => {
              const active = tab === item.key;
              const badge = item.key === "orders" ? pending : 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`relative flex shrink-0 items-center gap-2 rounded-t-xl px-3 py-3 text-xs font-semibold transition sm:px-4 ${
                    active ? "bg-[#f8f1f6] text-plum" : "text-ink-soft hover:text-plum"
                  }`}
                >
                  <Icon name={item.icon} size={15} />
                  {dict[item.label][lang]}
                  {badge > 0 ? (
                    <span dir="ltr" className="price-ltr rounded-full bg-rose px-1.5 text-[10px] font-bold text-white">
                      {badge}
                    </span>
                  ) : null}
                  {active ? (
                    <span
                      className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full"
                      style={{ backgroundImage: "linear-gradient(90deg,#7E1F86,#D95FA2)" }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7">
        {tab === "orders" ? <AdminOrders notify={notify} /> : null}
        {tab === "catalog" ? <AdminCatalog notify={notify} /> : null}
        {tab === "categories" ? <AdminCategories notify={notify} /> : null}
        {tab === "content" ? <AdminContent notify={notify} /> : null}
      </main>

      <ConfirmDialog
        open={resetOpen}
        title={dict["admin.reset"][lang]}
        text={dict["admin.reset_confirm"][lang]}
        confirmLabel={dict["admin.reset"][lang]}
        cancelLabel={dict["common.cancel"][lang]}
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemo();
          setResetOpen(false);
          notify(dict["admin.content.saved"][lang]);
        }}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                              Orders & analytics                            */
/* -------------------------------------------------------------------------- */

type Notify = (text: string, tone?: "success" | "error") => void;

const AdminOrders = ({ notify }: { notify: Notify }) => {
  const { orders, lang, setOrderStatus, deleteOrder } = useStore();
  const [kind, setKind] = useState<DateFilterKind>("today");
  const [custom, setCustom] = useState({
    from: toDateInput(startOfMonth(new Date())),
    to: toDateInput(new Date()),
  });
  const [detail, setDetail] = useState<Order | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Order | null>(null);

  const { current, previous } = useMemo(() => {
    const resolved = resolveRange(kind, custom);
    return {
      current: ordersInRange(orders, resolved.current).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
      previous: ordersInRange(orders, resolved.previous),
    };
  }, [orders, kind, custom]);

  const resolved = useMemo(() => resolveRange(kind, custom), [kind, custom]);
  const kpis = useMemo(() => computeKpis(current), [current]);
  const prevKpis = useMemo(() => computeKpis(previous), [previous]);

  const kpiCards = [
    {
      key: "orders",
      label: dict["admin.kpi.orders"][lang],
      value: kpis.orders,
      prev: prevKpis.orders,
      icon: "package" as const,
      currency: false,
    },
    {
      key: "confirmed",
      label: dict["admin.kpi.confirmed"][lang],
      value: kpis.confirmed,
      prev: prevKpis.confirmed,
      icon: "check" as const,
      currency: false,
    },
    {
      key: "revenue",
      label: dict["admin.kpi.revenue"][lang],
      value: kpis.revenue,
      prev: prevKpis.revenue,
      icon: "chart" as const,
      currency: true,
    },
    {
      key: "pending",
      label: dict["admin.kpi.pending"][lang],
      value: kpis.pending,
      prev: prevKpis.pending,
      icon: "clock" as const,
      currency: false,
      invert: true,
    },
  ];

  const exportCsv = () => {
    const confirmed = current.filter((order) => order.status === "confirmed");
    if (!confirmed.length) {
      notify(dict["admin.export_empty"][lang], "error");
      return;
    }
    const rows: Array<Array<string | number>> = [
      [
        "N° commande",
        "Date",
        "Heure",
        "Client",
        "Téléphone",
        "Wilaya",
        "Commune",
        "Adresse",
        "Type livraison",
        "Produit",
        "Teinte / couleur",
        "Quantité",
        "Prix unitaire (DA)",
        "Sous-total ligne (DA)",
        "Frais livraison (DA)",
        "Total commande (DA)",
        "Statut",
      ],
    ];
    confirmed.forEach((order) => {
      const wilaya = getWilaya(order.customer.wilayaCode);
      const date = new Date(order.createdAt);
      order.items.forEach((item) => {
        rows.push([
          order.code,
          date.toLocaleDateString("fr-FR"),
          date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
          order.customer.name,
          order.customer.phone,
          `${String(order.customer.wilayaCode).padStart(2, "0")} - ${wilaya?.fr ?? ""}`,
          order.customer.commune,
          order.customer.address || "-",
          order.customer.deliveryType === "home" ? "À domicile" : "Stop-Desk",
          item.name.fr,
          item.shadeName.fr,
          item.qty,
          item.price,
          item.price * item.qty,
          order.deliveryFee,
          order.total,
          "Confirmée",
        ]);
      });
    });
    const suffix = `${toDateInput(resolved.current.from)}_${toDateInput(resolved.current.to)}`;
    downloadCsv(`commandes-confirmees_${suffix}.csv`, rows);
    notify(`${confirmed.length} × ${dict["admin.status.confirmed"][lang]} · CSV`);
  };

  return (
    <div className="space-y-5">
      <AdminCard padding="sm">
        <div className="flex flex-wrap items-center gap-2">
          {FILTERS.map((filter) => {
            const active = kind === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setKind(filter.key)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
                  active ? "text-white shadow-md" : "bg-blush/60 text-ink-soft hover:bg-blush hover:text-plum"
                }`}
                style={active ? { backgroundImage: "linear-gradient(120deg,#7E1F86,#C0327F)" } : undefined}
              >
                {dict[filter.label][lang]}
              </button>
            );
          })}
          <span className="ms-auto hidden items-center gap-1.5 text-[11px] text-ink-soft sm:flex">
            <Icon name="calendar" size={14} />
            {formatRangeLabel(resolved.current, lang)}
          </span>
        </div>

        {kind === "custom" ? (
          <div className="mt-3 flex flex-wrap items-end gap-2 rounded-2xl bg-blush/40 p-2.5">
            <label className="flex-1">
              <span className="label">{dict["common.from"][lang]}</span>
              <input
                type="date"
                className="field py-2 text-xs"
                value={custom.from}
                onChange={(event) => setCustom((prev) => ({ ...prev, from: event.target.value }))}
              />
            </label>
            <Icon name="arrowRight" size={16} className="mb-2.5 text-ink-soft rtl:rotate-180" />
            <label className="flex-1">
              <span className="label">{dict["common.to"][lang]}</span>
              <input
                type="date"
                className="field py-2 text-xs"
                value={custom.to}
                onChange={(event) => setCustom((prev) => ({ ...prev, to: event.target.value }))}
              />
            </label>
          </div>
        ) : null}
      </AdminCard>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <AdminCard key={card.key} className="relative overflow-hidden">
            <div className="flex items-start justify-between">
              <p className="text-[10.5px] leading-tight font-semibold tracking-wide text-ink-soft uppercase">
                {card.label}
              </p>
              <span className="grid size-7 place-items-center rounded-full bg-blush text-plum">
                <Icon name={card.icon} size={14} />
              </span>
            </div>
            <p className="mt-2.5 text-xl font-extrabold text-ink sm:text-2xl">
              {card.currency ? <Price value={card.value} /> : <span dir="ltr" className="price-ltr">{card.value}</span>}
            </p>
            <div className="mt-2 flex items-center gap-1.5">
              <TrendBadge
                value={growth(card.value, card.prev)}
                labels={{
                  up: dict["admin.trend.up"][lang],
                  down: dict["admin.trend.down"][lang],
                  new: dict["admin.trend.new"][lang],
                }}
                invert={Boolean(card.invert)}
              />
              <span className="text-[9.5px] leading-tight text-ink-soft/80">{dict["admin.filter.prev"][lang]}</span>
            </div>
          </AdminCard>
        ))}
      </div>

      <AdminCard padding="none">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-nude/25 px-4 py-3">
          <div>
            <h2 className="heading text-sm text-ink sm:text-base">{dict["admin.table.title"][lang]}</h2>
            <p className="text-[10.5px] text-ink-soft">
              {withVars(dict["admin.orders_count"][lang], { n: current.length })} ·{" "}
              {dict["admin.kpi.avg"][lang]}: <Price value={kpis.average} className="font-semibold text-ink" />
            </p>
          </div>
          <button type="button" onClick={exportCsv} className="btn btn-primary px-3 py-2 text-[11px]">
            <Icon name="download" size={14} />
            {dict["admin.export"][lang]}
          </button>
        </div>

        {current.length === 0 ? (
          <p className="px-4 py-12 text-center text-xs text-ink-soft">{dict["admin.table.empty"][lang]}</p>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-start text-[11.5px]">
                <thead>
                  <tr className="border-b border-nude/25 text-[10px] tracking-wide text-ink-soft uppercase">
                    <th className="px-4 py-2.5 text-start font-semibold">{dict["admin.table.order"][lang]}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{dict["admin.table.customer"][lang]}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{dict["admin.table.location"][lang]}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{dict["admin.table.items"][lang]}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{dict["admin.table.total"][lang]}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{dict["admin.table.status"][lang]}</th>
                    <th className="px-4 py-2.5 text-end font-semibold">{dict["admin.table.actions"][lang]}</th>
                  </tr>
                </thead>
                <tbody>
                  {current.map((order) => (
                    <OrderRow
                      key={order.id}
                      order={order}
                      lang={lang}
                      onStatus={(status) => setOrderStatus(order.id, status)}
                      onView={() => setDetail(order)}
                      onDelete={() => setPendingDelete(order)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-nude/20 lg:hidden">
              {current.map((order) => (
                <OrderMobileRow
                  key={order.id}
                  order={order}
                  lang={lang}
                  onStatus={(status) => setOrderStatus(order.id, status)}
                  onView={() => setDetail(order)}
                  onDelete={() => setPendingDelete(order)}
                />
              ))}
            </ul>
          </>
        )}
      </AdminCard>

      <p className="px-1 text-[10.5px] text-ink-soft/80">{dict["admin.export_hint"][lang]}</p>

      <Overlay open={Boolean(detail)} onClose={() => setDetail(null)} labelledBy="order-detail">
        {detail ? (
          <>
            <ModalHeader
              id="order-detail"
              title={`${dict["admin.order.detail_title"][lang]} · ${detail.code}`}
              subtitle={formatDateTime(detail.createdAt, lang)}
              onClose={() => setDetail(null)}
            />
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="grid gap-2 sm:grid-cols-2">
                <Info label={dict["admin.table.customer"][lang]} value={detail.customer.name} />
                <Info label={dict["admin.order.phone"][lang]} value={detail.customer.phone} ltr />
                <Info
                  label={dict["checkout.wilaya"][lang]}
                  value={`${String(detail.customer.wilayaCode).padStart(2, "0")} — ${
                    getWilaya(detail.customer.wilayaCode)?.[lang] ?? ""
                  }`}
                />
                <Info label={dict["checkout.commune"][lang]} value={detail.customer.commune} />
                <Info
                  label={dict["admin.order.delivery"][lang]}
                  value={dict[detail.customer.deliveryType === "home" ? "checkout.home" : "checkout.desk"][lang]}
                />
                {detail.customer.address ? (
                  <Info label={dict["checkout.address"][lang]} value={detail.customer.address} />
                ) : null}
              </div>

              <h4 className="mt-4 mb-2 text-xs font-bold text-ink">{dict["admin.order.items"][lang]}</h4>
              <ul className="divide-y divide-nude/20 rounded-2xl border border-nude/30 bg-white px-3">
                {detail.items.map((item, index) => (
                  <li key={`${item.productId}-${index}`} className="flex items-center gap-2.5 py-2.5">
                    <div className="size-11 shrink-0 overflow-hidden rounded-lg bg-blush">
                      <img src={item.image} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11.5px] font-semibold text-ink">{pick(item.name, lang)}</p>
                      <p className="flex items-center gap-1 text-[10.5px] text-ink-soft">
                        <span className="size-2 rounded-full ring-1 ring-black/10" style={{ background: item.shadeHex }} />
                        {pick(item.shadeName, lang)} · ×{item.qty}
                      </p>
                    </div>
                    <Price value={item.price * item.qty} className="text-[11.5px] font-bold text-ink" />
                  </li>
                ))}
              </ul>

              <div className="mt-3 space-y-1.5 rounded-2xl bg-blush/50 p-3 text-[11.5px]">
                <Row label={dict["admin.order.subtotal"][lang]} value={detail.subtotal} />
                <Row label={dict["admin.order.delivery_fee"][lang]} value={detail.deliveryFee} />
                <div className="flex items-center justify-between border-t border-nude/40 pt-1.5">
                  <span className="font-bold text-ink">{dict["cart.total"][lang]}</span>
                  <Price value={detail.total} className="text-sm font-extrabold text-plum" />
                </div>
              </div>

              {detail.customer.notes ? (
                <div className="mt-3 rounded-2xl border border-nude/30 bg-white p-3">
                  <p className="text-[10px] font-bold tracking-wide text-ink-soft uppercase">
                    {dict["admin.order.notes"][lang]}
                  </p>
                  <p className="mt-1 text-[11.5px] text-ink">{detail.customer.notes}</p>
                </div>
              ) : null}

              <div className="mt-4">
                <span className="label">{dict["admin.table.status"][lang]}</span>
                <StatusSelect
                  status={detail.status}
                  lang={lang}
                  onChange={(status) => {
                    setOrderStatus(detail.id, status);
                    setDetail({ ...detail, status });
                  }}
                />
              </div>
            </div>
          </>
        ) : null}
      </Overlay>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={withVars(dict["admin.order.delete_confirm"][lang], { code: pendingDelete?.code ?? "" })}
        confirmLabel={dict["common.delete"][lang]}
        cancelLabel={dict["common.cancel"][lang]}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deleteOrder(pendingDelete.id);
          setPendingDelete(null);
          notify(dict["admin.content.saved"][lang]);
        }}
      />
    </div>
  );
};

const Info = ({ label, value, ltr = false }: { label: string; value: string; ltr?: boolean }) => (
  <div className="rounded-xl border border-nude/30 bg-white px-3 py-2">
    <p className="text-[9.5px] font-bold tracking-wide text-ink-soft uppercase">{label}</p>
    <p dir={ltr ? "ltr" : undefined} className={`mt-0.5 text-[11.5px] font-semibold text-ink ${ltr ? "price-ltr" : ""}`}>
      {value}
    </p>
  </div>
);

const Row = ({ label, value }: { label: string; value: number }) => (
  <div className="flex items-center justify-between text-ink-soft">
    <span>{label}</span>
    <Price value={value} className="font-semibold text-ink" />
  </div>
);

const STATUS_OPTIONS: OrderStatus[] = ["pending", "confirmed", "delivered", "cancelled"];

const statusLabel = (status: OrderStatus, lang: "fr" | "ar") =>
  ({
    pending: dict["admin.status.pending"][lang],
    confirmed: dict["admin.status.confirmed"][lang],
    delivered: dict["admin.status.delivered"][lang],
    cancelled: dict["admin.status.cancelled"][lang],
  })[status];

const StatusSelect = ({
  status,
  lang,
  onChange,
}: {
  status: OrderStatus;
  lang: "fr" | "ar";
  onChange: (status: OrderStatus) => void;
}) => {
  const tone = statusTone[status];
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">{dict["admin.table.status"][lang]}</span>
      <span
        className="pointer-events-none absolute start-2 size-1.5 rounded-full"
        style={{ background: tone.dot }}
      />
      <select
        value={status}
        onChange={(event) => onChange(event.target.value as OrderStatus)}
        className="appearance-none rounded-full border-0 py-1.5 ps-4 pe-6 text-[10.5px] font-bold"
        style={{ background: tone.bg, color: tone.fg }}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {statusLabel(option, lang)}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={11} className="pointer-events-none absolute end-1.5" style={{ color: tone.fg }} />
    </label>
  );
};

const OrderRow = ({
  order,
  lang,
  onStatus,
  onView,
  onDelete,
}: {
  order: Order;
  lang: "fr" | "ar";
  onStatus: (status: OrderStatus) => void;
  onView: () => void;
  onDelete: () => void;
}) => {
  const wilaya = getWilaya(order.customer.wilayaCode);
  const first = order.items[0];
  const extra = order.items.length - 1;
  return (
    <tr className="border-b border-nude/15 transition hover:bg-blush/25">
      <td className="px-4 py-2.5">
        <p dir="ltr" className="price-ltr font-bold text-plum">
          {order.code}
        </p>
        <p className="text-[10px] text-ink-soft">{formatDateTime(order.createdAt, lang)}</p>
      </td>
      <td className="px-3 py-2.5">
        <p className="font-semibold text-ink">{order.customer.name}</p>
        <p dir="ltr" className="price-ltr text-[10px] text-ink-soft">
          {order.customer.phone}
        </p>
      </td>
      <td className="px-3 py-2.5">
        <p className="font-medium text-ink">
          {String(order.customer.wilayaCode).padStart(2, "0")} — {wilaya?.[lang] ?? ""}
        </p>
        <p className="text-[10px] text-ink-soft">{order.customer.commune}</p>
      </td>
      <td className="px-3 py-2.5">
        <p className="max-w-[170px] truncate text-ink">{pick(first.name, lang)}</p>
        <p className="text-[10px] text-ink-soft">
          {pick(first.shadeName, lang)}
          {extra > 0 ? ` · +${extra}` : ""}
        </p>
      </td>
      <td className="px-3 py-2.5">
        <Price value={order.total} className="font-bold text-plum" />
        <p className="text-[10px] text-ink-soft">
          +<Price value={order.deliveryFee} />
        </p>
      </td>
      <td className="px-3 py-2.5">
        <StatusSelect status={order.status} lang={lang} onChange={onStatus} />
      </td>
      <td className="px-4 py-2.5">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={onView}
            aria-label={dict["admin.order.view"][lang]}
            className="grid size-7 place-items-center rounded-full bg-blush text-plum transition hover:bg-plum hover:text-white"
          >
            <Icon name="eye" size={14} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={dict["admin.order.delete"][lang]}
            className="grid size-7 place-items-center rounded-full bg-[#C0392B]/10 text-[#C0392B] transition hover:bg-[#C0392B] hover:text-white"
          >
            <Icon name="trash" size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
};

const OrderMobileRow = ({
  order,
  lang,
  onStatus,
  onView,
  onDelete,
}: {
  order: Order;
  lang: "fr" | "ar";
  onStatus: (status: OrderStatus) => void;
  onView: () => void;
  onDelete: () => void;
}) => {
  const wilaya = getWilaya(order.customer.wilayaCode);
  return (
    <li className="px-4 py-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p dir="ltr" className="price-ltr text-[11px] font-bold text-plum">
            {order.code}
          </p>
          <p className="text-[10px] text-ink-soft">{formatDateTime(order.createdAt, lang)}</p>
        </div>
        <Price value={order.total} className="text-sm font-extrabold text-ink" />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold text-ink">{order.customer.name}</p>
          <p className="truncate text-[10.5px] text-ink-soft">
            <span dir="ltr" className="price-ltr">
              {order.customer.phone}
            </span>{" "}
            · {wilaya?.[lang]} · {order.customer.commune}
          </p>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <StatusSelect status={order.status} lang={lang} onChange={onStatus} />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onView}
            aria-label={dict["admin.order.view"][lang]}
            className="grid size-8 place-items-center rounded-full bg-blush text-plum"
          >
            <Icon name="eye" size={15} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={dict["admin.order.delete"][lang]}
            className="grid size-8 place-items-center rounded-full bg-[#C0392B]/10 text-[#C0392B]"
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
      </div>
    </li>
  );
};
