import type { Localized } from "../types";

export type Testimonial = {
  id: string;
  name: Localized;
  wilaya: Localized;
  text: Localized;
  product: Localized;
  rating: number;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: { fr: "Amina B.", ar: "أمينة ب." },
    wilaya: { fr: "Alger", ar: "الجزائر" },
    text: {
      fr: "J’ai commandé le fond de teint Glow en teinte Beige Rosé et c’est exactement la couleur de la photo. Livraison en 48h, colis nickel. Je recommande à 100%.",
      ar: "طلبت كريم أساس Glow بدرجة بيج وردي، واللون نفسه تماماً كما في الصورة. وصل في 48 ساعة والطلب كان مغلّف بعناية. أنصح به 100%.",
    },
    product: { fr: "Fond de Teint Tube Glow", ar: "كريم أساس جلو" },
    rating: 5,
  },
  {
    id: "t2",
    name: { fr: "Yasmine K.", ar: "ياسمين ك." },
    wilaya: { fr: "Constantine", ar: "قسنطينة" },
    text: {
      fr: "La palette 18 teintes est une merveille, la pigmentation est vraiment au rendez-vous et elle ne fait pas de chute. Le paiement à la livraison me rassure beaucoup.",
      ar: "باليت 18 لوناً رائع، التصبيغ قوي فعلاً ولا يتساقط. الدفع عند الاستلام يطمئنني كثيراً.",
    },
    product: { fr: "Palette Eyeshadow 18 Teintes", ar: "باليت 18 لوناً" },
    rating: 5,
  },
  {
    id: "t3",
    name: { fr: "Souad M.", ar: "سعاد م." },
    wilaya: { fr: "Oran", ar: "وهران" },
    text: {
      fr: "On m’a conseillé la teinte Rosewood par DM, elle est parfaite pour tous les jours. Le rouge à lèvres tient toute la journée sans dessécher.",
      ar: "نصحوني بدرجة Rosewood عبر الرسائل، وهي مثالية لكل يوم. أحمر الشفاه يثبت طوال اليوم دون أن يجفف.",
    },
    product: { fr: "Rouge à Lèvres Satiné", ar: "أحمر شفاه ساتان" },
    rating: 5,
  },
  {
    id: "t4",
    name: { fr: "Nour H.", ar: "نور هـ." },
    wilaya: { fr: "Ouargla", ar: "ورقلة" },
    text: {
      fr: "La brosse soufflante a changé mon brushing : cheveux lisses en 10 minutes. Envoi rapide jusqu’à Ouargla, très bon suivi.",
      ar: "الفرشاة الحرارية غيّرت طريقة تصفيفي: شعر ناعم في 10 دقائق. الشحن سريع إلى ورقلة والمتابعة ممتازة.",
    },
    product: { fr: "Brosse Soufflante Professionnelle", ar: "فرشاة تجفيف احترافية" },
    rating: 5,
  },
  {
    id: "t5",
    name: { fr: "Meriem T.", ar: "مريم ت." },
    wilaya: { fr: "Blida", ar: "البليدة" },
    text: {
      fr: "Le lip oil Cherry est devenu mon indispensable, brillant mais pas collant. Emballage soigné et petit mot dans le colis, très attentionné.",
      ar: "زيت الشفاه Cherry أصبح أساسياً عندي، لامع دون لزوجة. تغليف أنيق وبطاقة صغيرة داخل الطلب، لمسة لطيفة.",
    },
    product: { fr: "Lip Oil Hydratant & Glossy", ar: "زيت الشفاه المرطب" },
    rating: 5,
  },
  {
    id: "t6",
    name: { fr: "Imane S.", ar: "إيمان س." },
    wilaya: { fr: "Sétif", ar: "سطيف" },
    text: {
      fr: "J’ai récupéré ma commande en stop-desk comme prévu, tout était conforme. Le mascara volume est top, je reprends la même teinte.",
      ar: "استلمت طلبي من مكتب التوصيل كما اتفقنا، كل شيء مطابق. ماسكارا الكثافة رائعة، سأعيد طلب نفس الدرجة.",
    },
    product: { fr: "Mascara Volume Intense", ar: "ماسكارا كثافة قصوى" },
    rating: 4,
  },
];
