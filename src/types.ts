export type Lang = "fr" | "ar";

export type Localized = { fr: string; ar: string };

export type Category = {
  id: string;
  name: Localized;
  icon: string;
  order: number;
};

export type Shade = {
  id: string;
  name: Localized;
  hex: string;
  image: string;
};

export type Product = {
  id: string;
  name: Localized;
  description: Localized;
  categoryId: string;
  price: number;
  oldPrice?: number;
  stock: "in" | "low" | "out";
  shades: Shade[];
  images: string[];
  featured?: boolean;
  createdAt: string;
};

export type Banner = {
  id: string;
  eyebrow: Localized;
  title: Localized;
  subtitle: Localized;
  cta: Localized;
  link: string;
  image: string;
  theme: "plum" | "rose" | "nude";
  order: number;
};

export type Settings = {
  brandName: Localized;
  tagline: Localized;
  announcement: Localized;
  deliveryMessage: Localized;
  instagram: string;
  facebook: string;
  maps: string;
  phone: string;
  email: string;
  hours: Localized;
};

export type CartLine = {
  productId: string;
  shadeId: string;
  qty: number;
};

export type OrderStatus = "pending" | "confirmed" | "delivered" | "cancelled";

export type DeliveryType = "home" | "desk";

export type OrderItem = {
  productId: string;
  name: Localized;
  shadeName: Localized;
  shadeHex: string;
  image: string;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  code: string;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
    wilayaCode: number;
    commune: string;
    address: string;
    deliveryType: DeliveryType;
    notes: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  source: "demo" | "storefront";
};
