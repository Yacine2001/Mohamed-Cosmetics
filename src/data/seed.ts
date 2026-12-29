import type { Banner, Category, Order, OrderStatus, Product, Settings } from "../types";
import { deliveryFeeFor, getWilaya } from "./wilayas";

export const seedCategories: Category[] = [
  { id: "maquillage", name: { fr: "Maquillage", ar: "مكياج" }, icon: "💄", order: 1 },
  { id: "levres", name: { fr: "Lèvres", ar: "شفاه" }, icon: "💋", order: 2 },
  { id: "teint", name: { fr: "Teint & Fond de teint", ar: "البشرة وكريم الأساس" }, icon: "🧴", order: 3 },
  { id: "yeux", name: { fr: "Yeux & Palettes", ar: "العيون والباليت" }, icon: "👁️", order: 4 },
  { id: "coiffure", name: { fr: "Articles Coiffure", ar: "مستلزمات الشعر" }, icon: "💇‍♀️", order: 5 },
  { id: "soins", name: { fr: "Soins & Cosmétiques", ar: "العناية والتجميل" }, icon: "🌿", order: 6 },
];

const seedDate = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
};

export const seedProducts: Product[] = [
  {
    id: "p-brosse",
    name: { fr: "Brosse Soufflante Professionnelle", ar: "فرشاة تجفيف احترافية" },
    description: {
      fr: "Brosse soufflante 3-en-1 : sèche, lisse et donne du volume en un seul geste. Deux niveaux de chaleur, picots céramique et câble rotatif 360°. Parfaite pour les cheveux épais comme pour les cheveux fins.",
      ar: "فرشاة 3 في 1: تجفف، تملّس وتمنح كثافة بحركة واحدة. درجتا حرارة، شعيرات سيراميك وكابل دوّار 360°. مناسبة للشعر الكثيف والخفيف.",
    },
    categoryId: "coiffure",
    price: 4500,
    oldPrice: 5500,
    stock: "in",
    featured: true,
    createdAt: seedDate(30),
    images: ["/images/products/brosse-plum.jpg", "/images/products/brosse-black.jpg"],
    shades: [
      {
        id: "s-brosse-plum",
        name: { fr: "Plum Burgundy", ar: "برقوقي" },
        hex: "#6E2140",
        image: "/images/products/brosse-plum.jpg",
      },
      {
        id: "s-brosse-black",
        name: { fr: "Matte Black", ar: "أسود مطفي" },
        hex: "#1C1A1F",
        image: "/images/products/brosse-black.jpg",
      },
    ],
  },
  {
    id: "p-fdt",
    name: { fr: "Fond de Teint Tube Glow 30ml", ar: "كريم أساس تيوب جلو 30 مل" },
    description: {
      fr: "Texture fluide au fini lumineux, couvrance modulable et tenue 12h. Il unifie le teint sans marquer les ridules. Cinq nuances pensées pour les carnations algériennes, du porcelaine à l’ambre profond.",
      ar: "تركيبة سائلة بلمعة طبيعية، تغطية قابلة للتعديل وثبات 12 ساعة. يوحّد لون البشرة دون إبراز الخطوط. خمس درجات مناسبة للبشرة الجزائرية من البورسلين إلى العنبري الغامق.",
    },
    categoryId: "teint",
    price: 600,
    oldPrice: 800,
    stock: "in",
    featured: true,
    createdAt: seedDate(22),
    images: [
      "/images/products/fdt-porcelaine.jpg",
      "/images/products/fdt-beige.jpg",
      "/images/products/fdt-dore.jpg",
      "/images/products/fdt-caramel.jpg",
      "/images/products/fdt-ambre.jpg",
    ],
    shades: [
      { id: "s-fdt-1", name: { fr: "Porcelaine", ar: "بورسلين" }, hex: "#F3DCCB", image: "/images/products/fdt-porcelaine.jpg" },
      { id: "s-fdt-2", name: { fr: "Beige Rosé", ar: "بيج وردي" }, hex: "#E9C6AC", image: "/images/products/fdt-beige.jpg" },
      { id: "s-fdt-3", name: { fr: "Doré", ar: "ذهبي" }, hex: "#D6A276", image: "/images/products/fdt-dore.jpg" },
      { id: "s-fdt-4", name: { fr: "Caramel", ar: "كراميل" }, hex: "#B27A50", image: "/images/products/fdt-caramel.jpg" },
      { id: "s-fdt-5", name: { fr: "Ambre Profond", ar: "عنبري غامق" }, hex: "#8A5634", image: "/images/products/fdt-ambre.jpg" },
    ],
  },
  {
    id: "p-lipoil",
    name: { fr: "Lip Oil Hydratant & Glossy", ar: "زيت الشفاه المرطب واللماع" },
    description: {
      fr: "Huile à lèvres hydratante au fini miroir. Elle nourrit, repulpe et illumine sans effet collant. Applicateur doe-foot en velours pour une pose précise.",
      ar: "زيت للشفاه مرطب بلمعة مرآة. يغذّي، ينفخ ويضيء دون لزوجة. تطبيق دقيق بمساح مخملي.",
    },
    categoryId: "levres",
    price: 350,
    stock: "in",
    featured: true,
    createdAt: seedDate(18),
    images: [
      "/images/products/lipoil-cherry.jpg",
      "/images/products/lipoil-clearrose.jpg",
      "/images/products/lipoil-berry.jpg",
      "/images/products/lipoil-caramel.jpg",
    ],
    shades: [
      { id: "s-lip-1", name: { fr: "Cherry", ar: "كرز" }, hex: "#B3202F", image: "/images/products/lipoil-cherry.jpg" },
      { id: "s-lip-2", name: { fr: "Clear Rose", ar: "وردي شفاف" }, hex: "#E8A0AE", image: "/images/products/lipoil-clearrose.jpg" },
      { id: "s-lip-3", name: { fr: "Berry", ar: "توت" }, hex: "#6E1B4B", image: "/images/products/lipoil-berry.jpg" },
      { id: "s-lip-4", name: { fr: "Caramel", ar: "كراميل" }, hex: "#B5754E", image: "/images/products/lipoil-caramel.jpg" },
    ],
  },
  {
    id: "p-rouge",
    name: { fr: "Rouge à Lèvres Satiné", ar: "أحمر شفاه ساتان" },
    description: {
      fr: "Pigmentation intense en un seul passage, fini satiné confortable et tenue 8h. Enrichi en beurre de karité pour ne jamais dessécher les lèvres.",
      ar: "تصبيغ قوي بمرور واحد، لمسة ساتان مريحة وثبات 8 ساعات. غني بزبدة الشيا لترطيب الشفاه.",
    },
    categoryId: "levres",
    price: 400,
    oldPrice: 500,
    stock: "in",
    featured: true,
    createdAt: seedDate(12),
    images: [
      "/images/products/rouge-redvelvet.jpg",
      "/images/products/rouge-nudemocha.jpg",
      "/images/products/rouge-rosewood.jpg",
      "/images/products/rouge-burgundy.jpg",
      "/images/products/rouge-coral.jpg",
    ],
    shades: [
      { id: "s-rouge-1", name: { fr: "Red Velvet", ar: "مخمل أحمر" }, hex: "#8E1226", image: "/images/products/rouge-redvelvet.jpg" },
      { id: "s-rouge-2", name: { fr: "Nude Mocha", ar: "نيود موكا" }, hex: "#A97258", image: "/images/products/rouge-nudemocha.jpg" },
      { id: "s-rouge-3", name: { fr: "Rosewood", ar: "خشب الورد" }, hex: "#A64A5C", image: "/images/products/rouge-rosewood.jpg" },
      { id: "s-rouge-4", name: { fr: "Burgundy", ar: "بورغندي" }, hex: "#6B1733", image: "/images/products/rouge-burgundy.jpg" },
      { id: "s-rouge-5", name: { fr: "Coral", ar: "مرجاني" }, hex: "#E0594A", image: "/images/products/rouge-coral.jpg" },
    ],
  },
  {
    id: "p-palette",
    name: { fr: "Palette Eyeshadow 18 Teintes", ar: "باليت ظلال عيون 18 لوناً" },
    description: {
      fr: "18 teintes mates, satinées et métallisées, richement pigmentées et faciles à estomper. Miroir intégré, format voyage. Deux ambiances : Neutral Nude pour tous les jours, Warm Bronze pour les looks du soir.",
      ar: "18 درجة مطفية وساتان ومعدنية، تصبيغ غني وسهل الدمج. مرآة مدمجة وحجم مناسب للسفر. تشكيلتان: نيود محايد لكل يوم، وبرونز دافئ للسهرات.",
    },
    categoryId: "yeux",
    price: 1400,
    oldPrice: 1800,
    stock: "in",
    featured: true,
    createdAt: seedDate(8),
    images: ["/images/products/palette-neutral.jpg", "/images/products/palette-bronze.jpg"],
    shades: [
      { id: "s-pal-1", name: { fr: "Neutral Nude", ar: "نيود محايد" }, hex: "#C8A18B", image: "/images/products/palette-neutral.jpg" },
      { id: "s-pal-2", name: { fr: "Warm Bronze", ar: "برونز دافئ" }, hex: "#BE7E48", image: "/images/products/palette-bronze.jpg" },
    ],
  },
  {
    id: "p-mascara",
    name: { fr: "Mascara Volume Intense", ar: "ماسكارا كثافة قصوى" },
    description: {
      fr: "Volume intense dès la première couche, brosse courbée qui attrape même les cils courts. Formule longue tenue, résistante à la chaleur, sans paquets.",
      ar: "كثافة فورية من الطبقة الأولى، فرشاة منحنية تصل حتى للرموش القصيرة. تركيبة طويلة الثبات لا تتكتل.",
    },
    categoryId: "yeux",
    price: 500,
    stock: "low",
    createdAt: seedDate(5),
    images: ["/images/products/mascara-noir.jpg"],
    shades: [
      { id: "s-mascara", name: { fr: "Noir Intense", ar: "أسود مكثف" }, hex: "#1A1418", image: "/images/products/mascara-noir.jpg" },
    ],
  },
  {
    id: "p-blush",
    name: { fr: "Blush Poudre Rosé", ar: "بلاش بودرة وردي" },
    description: {
      fr: "Blush poudre pressée au fini peau de pêche. Se fond au doigt en quelques secondes et illumine le teint toute la journée. Boîtier miroir de poche.",
      ar: "بلاش بودرة مضغوطة بلمسة خوخية. يندمج بالأصابع في ثوانٍ ويمنح إشراقة تدوم طول اليوم. علبة بمرآة صغيرة.",
    },
    categoryId: "maquillage",
    price: 450,
    oldPrice: 600,
    stock: "in",
    createdAt: seedDate(16),
    images: ["/images/products/blush-peche.jpg", "/images/products/blush-berry.jpg"],
    shades: [
      { id: "s-blush-1", name: { fr: "Pêche Rosée", ar: "خوخي وردي" }, hex: "#D9826F", image: "/images/products/blush-peche.jpg" },
      { id: "s-blush-2", name: { fr: "Berry", ar: "توتي" }, hex: "#B23A6B", image: "/images/products/blush-berry.jpg" },
    ],
  },
  {
    id: "p-serum",
    name: { fr: "Sérum Éclat Vitamine C 30ml", ar: "سيروم إشراقة فيتامين سي 30 مل" },
    description: {
      fr: "Sérum concentré en vitamine C stabilisée : éclat immédiat, taches atténuées et grain de peau affiné. Texture légère qui pénètre vite, sans film gras.",
      ar: "سيروم مركّز بفيتامين سي الثابت: إشراقة فورية، تلطيف البقع وتحسين ملمس البشرة. تركيبته خفيفة تمتص سريعاً دون طبقة دهنية.",
    },
    categoryId: "soins",
    price: 2900,
    stock: "in",
    createdAt: seedDate(3),
    images: ["/images/products/serum-vitamine.jpg"],
    shades: [
      { id: "s-serum", name: { fr: "Éclat Vitamine C", ar: "إشراقة فيتامين سي" }, hex: "#E9B96F", image: "/images/products/serum-vitamine.jpg" },
    ],
  },
];

export const seedBanners: Banner[] = [
  {
    id: "b-1",
    eyebrow: { fr: "Nouveau à Oued Djer", ar: "جديد في وادي جر" },
    title: { fr: "Votre rituel beauté, livré chez vous", ar: "روتين جمالك، يُوصَل إلى بابك" },
    subtitle: {
      fr: "Cosmétiques, maquillage et articles de coiffure sélectionnés avec soin — paiement à la livraison dans les 58 wilayas.",
      ar: "مستحضرات تجميل، مكياج ومستلزمات تصفيف مختارة بعناية — الدفع عند الاستلام في 58 ولاية.",
    },
    cta: { fr: "Découvrir la boutique", ar: "اكتشف المتجر" },
    link: "#catalogue",
    image: "/images/products/lipoil-cherry.jpg",
    theme: "plum",
    order: 1,
  },
  {
    id: "b-2",
    eyebrow: { fr: "Coiffure pro", ar: "تصفيف احترافي" },
    title: { fr: "Un brushing de salon, à la maison", ar: "تصفيف صالون… في المنزل" },
    subtitle: {
      fr: "La brosse soufflante préférée de nos clientes : lisse, volume et brillance en quelques minutes.",
      ar: "الفرشاة الحرارية المفضلة لعميلاتنا: تنعيم، كثافة ولمعان في دقائق.",
    },
    cta: { fr: "Voir les articles coiffure", ar: "شاهد مستلزمات الشعر" },
    link: "#catalogue?cat=coiffure",
    image: "/images/products/brosse-plum.jpg",
    theme: "rose",
    order: 2,
  },
  {
    id: "b-3",
    eyebrow: { fr: "5 nuances", ar: "5 درجات" },
    title: { fr: "Trouvez votre fond de teint Glow", ar: "اعثر على كريم الأساس جلو" },
    subtitle: {
      fr: "Du porcelaine à l’ambre profond, un fini lumineux qui tient 12h — à 600 DA au lieu de 800 DA.",
      ar: "من البورسلين إلى العنبري الغامق، لمسة مضيئة تدوم 12 ساعة — بـ600 دج بدل 800 دج.",
    },
    cta: { fr: "Trouver ma nuance", ar: "اختر درجتك" },
    link: "#catalogue?cat=teint",
    image: "/images/products/fdt-dore.jpg",
    theme: "nude",
    order: 3,
  },
];

export const seedSettings: Settings = {
  brandName: { fr: "Mohamed Cosmétique", ar: "محمد كوزمتيك" },
  tagline: {
    fr: "Cosmétiques 🥇 • Maquillage 💄 • Articles Coiffure 💇‍♀️",
    ar: "مستحضرات تجميل 🥇 • مكياج 💄 • مستلزمات تصفيف 💇‍♀️",
  },
  announcement: {
    fr: "Livraison disponible 58 wilayas — Paiement à la livraison 🚚",
    ar: "التوصيل متوفر 58 ولاية — الدفع عند الاستلام 🚚",
  },
  deliveryMessage: {
    fr: "Livraison 58 wilayas • Paiement à la livraison",
    ar: "التوصيل 58 ولاية • الدفع عند الاستلام",
  },
  instagram: "https://www.instagram.com/mohamed_cosmetiqque/",
  facebook: "https://www.facebook.com/Glagtil09/",
  maps: "https://www.google.com/maps?q=CHG6+J93+Mohamed-cosm%C3%A9tiques,+Oued+Djer&ftid=0x128f7b26800147f1:0x99eb144dacaaad94",
  phone: "+213 555 12 34 56",
  email: "contact@mohamed-cosmetique.dz",
  hours: { fr: "Sam – Jeu · 09:00 – 19:00", ar: "السبت – الخميس · 09:00 – 19:00" },
};

type SeedItem = { productId: string; shadeId: string; qty: number };

type SeedOrder = {
  daysAgo: number;
  time: [number, number];
  status: OrderStatus;
  name: string;
  phone: string;
  wilaya: number;
  commune: string;
  deliveryType: "home" | "desk";
  items: SeedItem[];
};

const SEED_ORDERS: SeedOrder[] = [
  { daysAgo: 0, time: [9, 42], status: "confirmed", name: "Amine Benali", phone: "0555 21 44 87", wilaya: 16, commune: "Bab Ezzouar", deliveryType: "home", items: [{ productId: "p-rouge", shadeId: "s-rouge-1", qty: 2 }, { productId: "p-lipoil", shadeId: "s-lip-2", qty: 1 }] },
  { daysAgo: 0, time: [12, 15], status: "pending", name: "Sarah Belkacem", phone: "0661 09 32 18", wilaya: 31, commune: "Es Senia", deliveryType: "desk", items: [{ productId: "p-fdt", shadeId: "s-fdt-2", qty: 1 }, { productId: "p-mascara", shadeId: "s-mascara", qty: 1 }] },
  { daysAgo: 0, time: [17, 8], status: "delivered", name: "Nadia Boudiaf", phone: "0770 45 66 21", wilaya: 9, commune: "Boufarik", deliveryType: "home", items: [{ productId: "p-palette", shadeId: "s-pal-2", qty: 1 }] },
  { daysAgo: 1, time: [10, 30], status: "confirmed", name: "Mohamed Cherif", phone: "0550 78 12 90", wilaya: 25, commune: "El Khroub", deliveryType: "home", items: [{ productId: "p-brosse", shadeId: "s-brosse-plum", qty: 1 }] },
  { daysAgo: 1, time: [19, 5], status: "cancelled", name: "Imene Saidi", phone: "0698 33 77 42", wilaya: 30, commune: "Ouargla", deliveryType: "desk", items: [{ productId: "p-lipoil", shadeId: "s-lip-1", qty: 2 }] },
  { daysAgo: 2, time: [14, 22], status: "confirmed", name: "Yacine Brahimi", phone: "0556 90 34 12", wilaya: 19, commune: "El Eulma", deliveryType: "home", items: [{ productId: "p-blush", shadeId: "s-blush-1", qty: 1 }, { productId: "p-rouge", shadeId: "s-rouge-3", qty: 1 }] },
  { daysAgo: 3, time: [11, 47], status: "delivered", name: "Meriem Taleb", phone: "0771 12 65 09", wilaya: 6, commune: "Akbou", deliveryType: "home", items: [{ productId: "p-fdt", shadeId: "s-fdt-4", qty: 2 }, { productId: "p-lipoil", shadeId: "s-lip-4", qty: 1 }] },
  { daysAgo: 4, time: [16, 10], status: "confirmed", name: "Sofiane Belaid", phone: "0554 44 90 76", wilaya: 22, commune: "Sidi Bel Abbès", deliveryType: "desk", items: [{ productId: "p-palette", shadeId: "s-pal-1", qty: 1 }, { productId: "p-mascara", shadeId: "s-mascara", qty: 1 }] },
  { daysAgo: 5, time: [9, 5], status: "pending", name: "Rania Mokrani", phone: "0669 21 05 33", wilaya: 15, commune: "Draa Ben Khedda", deliveryType: "home", items: [{ productId: "p-serum", shadeId: "s-serum", qty: 1 }] },
  { daysAgo: 6, time: [20, 18], status: "delivered", name: "Karim Zeroual", phone: "0772 08 55 64", wilaya: 23, commune: "El Bouni", deliveryType: "home", items: [{ productId: "p-rouge", shadeId: "s-rouge-4", qty: 3 }, { productId: "p-blush", shadeId: "s-blush-2", qty: 1 }] },
  { daysAgo: 8, time: [13, 30], status: "confirmed", name: "Lina Merabet", phone: "0551 67 22 19", wilaya: 13, commune: "Mansourah", deliveryType: "desk", items: [{ productId: "p-brosse", shadeId: "s-brosse-black", qty: 1 }] },
  { daysAgo: 10, time: [15, 45], status: "delivered", name: "Abdellah Kaci", phone: "0665 31 78 02", wilaya: 17, commune: "Aïn Oussera", deliveryType: "home", items: [{ productId: "p-fdt", shadeId: "s-fdt-5", qty: 1 }, { productId: "p-lipoil", shadeId: "s-lip-3", qty: 2 }] },
  { daysAgo: 13, time: [11, 12], status: "confirmed", name: "Hicham Bouzid", phone: "0778 43 09 55", wilaya: 35, commune: "Boudouaou", deliveryType: "home", items: [{ productId: "p-palette", shadeId: "s-pal-2", qty: 1 }, { productId: "p-rouge", shadeId: "s-rouge-5", qty: 1 }] },
  { daysAgo: 16, time: [10, 50], status: "confirmed", name: "Amina Khelifi", phone: "0559 14 63 27", wilaya: 42, commune: "Koléa", deliveryType: "desk", items: [{ productId: "p-serum", shadeId: "s-serum", qty: 2 }] },
  { daysAgo: 20, time: [18, 20], status: "delivered", name: "Walid Guerroui", phone: "0662 88 41 09", wilaya: 5, commune: "Barika", deliveryType: "home", items: [{ productId: "p-mascara", shadeId: "s-mascara", qty: 2 }, { productId: "p-blush", shadeId: "s-blush-1", qty: 1 }] },
  { daysAgo: 24, time: [12, 5], status: "pending", name: "Wissam Ait Ali", phone: "0773 56 90 14", wilaya: 47, commune: "Métlili", deliveryType: "desk", items: [{ productId: "p-fdt", shadeId: "s-fdt-3", qty: 1 }] },
  { daysAgo: 27, time: [15, 35], status: "confirmed", name: "Nour El Houda Mansouri", phone: "0552 30 77 88", wilaya: 28, commune: "M'Sila", deliveryType: "home", items: [{ productId: "p-rouge", shadeId: "s-rouge-2", qty: 2 }, { productId: "p-lipoil", shadeId: "s-lip-2", qty: 1 }, { productId: "p-mascara", shadeId: "s-mascara", qty: 1 }] },
  { daysAgo: 36, time: [9, 55], status: "confirmed", name: "Sara Benslimane", phone: "0668 19 04 62", wilaya: 29, commune: "Mostaganem", deliveryType: "home", items: [{ productId: "p-palette", shadeId: "s-pal-1", qty: 1 }] },
  { daysAgo: 43, time: [14, 40], status: "delivered", name: "Bilal Ferhat", phone: "0775 27 63 90", wilaya: 39, commune: "El Oued", deliveryType: "desk", items: [{ productId: "p-brosse", shadeId: "s-brosse-plum", qty: 1 }] },
  { daysAgo: 49, time: [17, 25], status: "confirmed", name: "Yasmine Haddad", phone: "0557 62 11 43", wilaya: 1, commune: "Adrar", deliveryType: "home", items: [{ productId: "p-fdt", shadeId: "s-fdt-1", qty: 2 }, { productId: "p-lipoil", shadeId: "s-lip-1", qty: 1 }] },
];

export const buildSeedOrders = (): Order[] => {
  const now = new Date();
  return SEED_ORDERS.map((seed, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() - seed.daysAgo);
    date.setHours(seed.time[0], seed.time[1], 0, 0);
    if (date.getTime() > now.getTime()) date.setTime(now.getTime() - (index + 1) * 60000);

    const items = seed.items.map((item) => {
      const product = seedProducts.find((p) => p.id === item.productId) ?? seedProducts[0];
      const shade = product.shades.find((s) => s.id === item.shadeId) ?? product.shades[0];
      return {
        productId: product.id,
        name: product.name,
        shadeName: shade.name,
        shadeHex: shade.hex,
        image: shade.image,
        price: product.price,
        qty: item.qty,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const wilaya = getWilaya(seed.wilaya);
    const deliveryFee = deliveryFeeFor(wilaya?.code, seed.deliveryType);

    return {
      id: `o-seed-${index + 1}`,
      code: `MC-${String(1041 + index).padStart(4, "0")}`,
      createdAt: date.toISOString(),
      customer: {
        name: seed.name,
        phone: seed.phone,
        wilayaCode: seed.wilaya,
        commune: seed.commune,
        address: seed.deliveryType === "home" ? `${seed.commune}, ${wilaya?.fr ?? ""}` : "",
        deliveryType: seed.deliveryType,
        notes: "",
      },
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status: seed.status,
      source: "demo" as const,
    };
  }).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
};
