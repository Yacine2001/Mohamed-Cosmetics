import type { Order, OrderStatus } from "../types";
import { addDays, parseDateInput, startOfDay, startOfMonth } from "./utils";

export type DateFilterKind = "today" | "yesterday" | "7d" | "month" | "custom";

export type Range = { from: Date; to: Date };

export type ResolvedRange = {
  current: Range;
  previous: Range;
  durationMs: number;
};

const shift = (range: Range, ms: number): Range => ({
  from: new Date(range.from.getTime() - ms),
  to: new Date(range.to.getTime() - ms),
});

/** Current period + the immediately preceding period of the same length. */
export const resolveRange = (
  kind: DateFilterKind,
  custom: { from: string; to: string } = { from: "", to: "" },
  now = new Date(),
): ResolvedRange => {
  let current: Range;

  switch (kind) {
    case "today":
      current = { from: startOfDay(now), to: now };
      break;
    case "yesterday": {
      const today = startOfDay(now);
      current = { from: addDays(today, -1), to: today };
      break;
    }
    case "7d":
      current = { from: startOfDay(addDays(now, -6)), to: now };
      break;
    case "month":
      current = { from: startOfMonth(now), to: now };
      break;
    default: {
      const from = custom.from ? parseDateInput(custom.from) : startOfMonth(now);
      const to = custom.to ? parseDateInput(custom.to, true) : now;
      current = from.getTime() <= to.getTime() ? { from, to } : { from: parseDateInput(custom.to, false), to: parseDateInput(custom.from, true) };
    }
  }

  const durationMs = Math.max(1000, current.to.getTime() - current.from.getTime());
  return { current, previous: shift(current, durationMs), durationMs };
};

const inRange = (iso: string, range: Range) => {
  const time = new Date(iso).getTime();
  return time >= range.from.getTime() && time <= range.to.getTime();
};

export const ordersInRange = (orders: Order[], range: Range) =>
  orders.filter((order) => inRange(order.createdAt, range));

export type Kpis = {
  orders: number;
  confirmed: number;
  revenue: number;
  pending: number;
  average: number;
  delivered: number;
};

export const computeKpis = (orders: Order[]): Kpis => {
  const confirmedOrders = orders.filter((o) => o.status === "confirmed" || o.status === "delivered");
  const revenue = confirmedOrders.reduce((sum, o) => sum + o.total, 0);
  return {
    orders: orders.length,
    confirmed: confirmedOrders.length,
    revenue,
    pending: orders.filter((o) => o.status === "pending" || o.status === "cancelled").length,
    average: confirmedOrders.length ? Math.round(revenue / confirmedOrders.length) : 0,
    delivered: orders.filter((o) => o.status === "delivered").length,
  };
};

export const growth = (current: number, previous: number): number | null => {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
};

export const statusTone: Record<OrderStatus, { bg: string; fg: string; dot: string }> = {
  pending: { bg: "rgba(217,138,43,0.14)", fg: "#A5641A", dot: "#D98A2B" },
  confirmed: { bg: "rgba(126,31,134,0.12)", fg: "#7E1F86", dot: "#7E1F86" },
  delivered: { bg: "rgba(46,158,107,0.14)", fg: "#1F7A52", dot: "#2E9E6B" },
  cancelled: { bg: "rgba(192,57,43,0.12)", fg: "#9B2C20", dot: "#C0392B" },
};

export const formatRangeLabel = (range: Range, lang: "fr" | "ar") => {
  const fmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-DZ-u-nu-latn" : "fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const sameDay = range.from.toDateString() === range.to.toDateString();
  return sameDay ? fmt.format(range.from) : `${fmt.format(range.from)} → ${fmt.format(range.to)}`;
};
