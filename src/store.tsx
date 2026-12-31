import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  Banner,
  CartLine,
  Category,
  Lang,
  Order,
  OrderStatus,
  Product,
  Settings,
  Shade,
} from "./types";
import { buildSeedOrders, seedBanners, seedCategories, seedProducts, seedSettings } from "./data/seed";
import { uid } from "./lib/utils";

const STORAGE_KEY = "mc-store-v1";

type Persisted = {
  lang: Lang;
  settings: Settings;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  orders: Order[];
  cart: CartLine[];
  favorites: string[];
};

const buildInitial = (): Persisted => ({
  lang: "fr",
  settings: seedSettings,
  categories: seedCategories,
  products: seedProducts,
  banners: seedBanners,
  orders: buildSeedOrders(),
  cart: [],
  favorites: [],
});

const loadPersisted = (): Persisted => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitial();
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    const base = buildInitial();
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) return base;
    return {
      lang: parsed.lang === "ar" ? "ar" : "fr",
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      categories: parsed.categories?.length ? parsed.categories : base.categories,
      products: parsed.products,
      banners: parsed.banners?.length ? parsed.banners : base.banners,
      orders: Array.isArray(parsed.orders) ? parsed.orders : base.orders,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    };
  } catch {
    return buildInitial();
  }
};

type Toast = { id: number; text: string; tone: "success" | "error" };

type StoreValue = {
  lang: Lang;
  dir: "rtl" | "ltr";
  settings: Settings;
  categories: Category[];
  products: Product[];
  banners: Banner[];
  orders: Order[];
  cart: CartLine[];
  favorites: string[];
  setLang: (lang: Lang) => void;
  setSettings: (patch: Partial<Settings>) => void;
  addCategory: (category: Omit<Category, "id" | "order">) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  moveCategory: (id: string, direction: -1 | 1) => void;
  addProduct: (product: Omit<Product, "id" | "createdAt">) => string;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addBanner: (banner?: Partial<Banner>) => void;
  updateBanner: (id: string, patch: Partial<Banner>) => void;
  deleteBanner: (id: string) => void;
  moveBanner: (id: string, direction: -1 | 1) => void;
  addToCart: (productId: string, shade: Shade, qty?: number) => void;
  setQty: (productId: string, shadeId: string, qty: number) => void;
  removeLine: (productId: string, shadeId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => boolean;
  addOrder: (order: Omit<Order, "id" | "code" | "createdAt" | "source">) => Order;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
  resetDemo: () => void;
  toast: Toast | null;
  notify: (text: string, tone?: "success" | "error") => void;
  search: string;
  setSearch: (value: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  lastOrderCode: string | null;
};

const StoreContext = createContext<StoreValue | null>(null);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<Persisted>(() => loadPersisted());
  const [toast, setToast] = useState<Toast | null>(null);
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full — the prototype keeps working in memory */
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  }, [state.lang]);

  const notify = useCallback((text: string, tone: "success" | "error" = "success") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const patch = useCallback((updater: (prev: Persisted) => Persisted) => setState(updater), []);

  const value: StoreValue = useMemo(() => {
    const sortByOrder = <T extends { order: number }>(items: T[]) =>
      [...items].sort((a, b) => a.order - b.order);

    return {
      lang: state.lang,
      dir: state.lang === "ar" ? "rtl" : "ltr",
      settings: state.settings,
      categories: sortByOrder(state.categories),
      products: state.products,
      banners: sortByOrder(state.banners),
      orders: state.orders,
      cart: state.cart,
      favorites: state.favorites,
      toast,
      notify,
      search,
      setSearch,
      cartOpen,
      setCartOpen,
      checkoutOpen,
      setCheckoutOpen,
      lastOrderCode,

      setLang: (lang) => patch((prev) => ({ ...prev, lang })),

      setSettings: (p) => patch((prev) => ({ ...prev, settings: { ...prev.settings, ...p } })),

      addCategory: (category) =>
        patch((prev) => ({
          ...prev,
          categories: [
            ...prev.categories,
            { ...category, id: uid("cat"), order: (Math.max(0, ...prev.categories.map((c) => c.order)) || 0) + 1 },
          ],
        })),

      updateCategory: (id, p) =>
        patch((prev) => ({
          ...prev,
          categories: prev.categories.map((c) => (c.id === id ? { ...c, ...p } : c)),
        })),

      deleteCategory: (id) =>
        patch((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) })),

      moveCategory: (id, direction) =>
        patch((prev) => {
          const list = sortByOrder(prev.categories).map((c, i) => ({ ...c, order: i + 1 }));
          const index = list.findIndex((c) => c.id === id);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= list.length) return prev;
          [list[index], list[target]] = [list[target], list[index]];
          return { ...prev, categories: list.map((c, i) => ({ ...c, order: i + 1 })) };
        }),

      addProduct: (product) => {
        const id = uid("p");
        patch((prev) => ({
          ...prev,
          products: [{ ...product, id, createdAt: new Date().toISOString() }, ...prev.products],
        }));
        return id;
      },

      updateProduct: (id, p) =>
        patch((prev) => ({
          ...prev,
          products: prev.products.map((product) => (product.id === id ? { ...product, ...p } : product)),
        })),

      deleteProduct: (id) =>
        patch((prev) => ({
          ...prev,
          products: prev.products.filter((product) => product.id !== id),
          favorites: prev.favorites.filter((f) => f !== id),
          cart: prev.cart.filter((line) => line.productId !== id),
        })),

      addBanner: (banner) =>
        patch((prev) => ({
          ...prev,
          banners: [
            ...prev.banners,
            {
              id: uid("b"),
              eyebrow: { fr: "Nouveau", ar: "جديد" },
              title: { fr: "Nouvelle bannière", ar: "بانر جديد" },
              subtitle: { fr: "Modifiez ce texte depuis le dashboard.", ar: "عدّل هذا النص من لوحة التحكم." },
              cta: { fr: "Découvrir", ar: "اكتشف" },
              link: "#catalogue",
              image: "/images/products/palette-neutral.jpg",
              theme: "plum",
              order: (Math.max(0, ...prev.banners.map((b) => b.order)) || 0) + 1,
              ...banner,
            },
          ],
        })),

      updateBanner: (id, p) =>
        patch((prev) => ({
          ...prev,
          banners: prev.banners.map((b) => (b.id === id ? { ...b, ...p } : b)),
        })),

      deleteBanner: (id) =>
        patch((prev) => ({ ...prev, banners: prev.banners.filter((b) => b.id !== id) })),

      moveBanner: (id, direction) =>
        patch((prev) => {
          const list = sortByOrder(prev.banners).map((b, i) => ({ ...b, order: i + 1 }));
          const index = list.findIndex((b) => b.id === id);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= list.length) return prev;
          [list[index], list[target]] = [list[target], list[index]];
          return { ...prev, banners: list.map((b, i) => ({ ...b, order: i + 1 })) };
        }),

      addToCart: (productId, shade, qty = 1) =>
        patch((prev) => {
          const existing = prev.cart.find((line) => line.productId === productId && line.shadeId === shade.id);
          if (existing) {
            return {
              ...prev,
              cart: prev.cart.map((line) =>
                line.productId === productId && line.shadeId === shade.id
                  ? { ...line, qty: Math.min(20, line.qty + qty) }
                  : line,
              ),
            };
          }
          return { ...prev, cart: [...prev.cart, { productId, shadeId: shade.id, qty }] };
        }),

      setQty: (productId, shadeId, qty) =>
        patch((prev) => ({
          ...prev,
          cart: prev.cart
            .map((line) =>
              line.productId === productId && line.shadeId === shadeId
                ? { ...line, qty: Math.max(0, Math.min(20, qty)) }
                : line,
            )
            .filter((line) => line.qty > 0),
        })),

      removeLine: (productId, shadeId) =>
        patch((prev) => ({
          ...prev,
          cart: prev.cart.filter((line) => !(line.productId === productId && line.shadeId === shadeId)),
        })),

      clearCart: () => patch((prev) => ({ ...prev, cart: [] })),

      toggleFavorite: (productId) => {
        let added = false;
        patch((prev) => {
          added = !prev.favorites.includes(productId);
          return {
            ...prev,
            favorites: added
              ? [...prev.favorites, productId]
              : prev.favorites.filter((f) => f !== productId),
          };
        });
        return added;
      },

      addOrder: (order) => {
        const highest = state.orders.reduce((max, existing) => {
          const match = existing.code.match(/(\d+)$/);
          return match ? Math.max(max, Number(match[1])) : max;
        }, 1040);
        const created: Order = {
          ...order,
          id: uid("o"),
          code: `MC-${highest + 1}`,
          createdAt: new Date().toISOString(),
          source: "storefront",
        };
        patch((prev) => ({ ...prev, orders: [created, ...prev.orders], cart: [] }));
        setLastOrderCode(created.code);
        return created;
      },

      setOrderStatus: (id, status) =>
        patch((prev) => ({
          ...prev,
          orders: prev.orders.map((order) => (order.id === id ? { ...order, status } : order)),
        })),

      deleteOrder: (id) =>
        patch((prev) => ({ ...prev, orders: prev.orders.filter((order) => order.id !== id) })),

      resetDemo: () => {
        setState(buildInitial());
        setLastOrderCode(null);
      },
    };
  }, [state, toast, notify, cartOpen, checkoutOpen, lastOrderCode, patch, search]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
};

export const useCartDetails = () => {
  const { cart, products } = useStore();
  return useMemo(() => {
    const lines = cart
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        if (!product) return null;
        const shade = product.shades.find((s) => s.id === line.shadeId) ?? product.shades[0];
        if (!shade) return null;
        return { ...line, product, shade, lineTotal: product.price * line.qty };
      })
      .filter(Boolean) as Array<{
      productId: string;
      shadeId: string;
      qty: number;
      product: Product;
      shade: Shade;
      lineTotal: number;
    }>;

    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      subtotal: lines.reduce((sum, line) => sum + line.lineTotal, 0),
    };
  }, [cart, products]);
};
