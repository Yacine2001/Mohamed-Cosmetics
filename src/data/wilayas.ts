export type Wilaya = {
  code: number;
  fr: string;
  ar: string;
  zone: 1 | 2 | 3 | 4 | 5;
};

const Z1 = [9, 16, 35, 42];
const Z2 = [
  2, 3, 4, 5, 6, 7, 10, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31,
  34, 36, 38, 40, 41, 43, 44, 45, 46, 48,
];
const Z3 = [8, 30, 32, 47, 49, 50, 51, 53, 54, 55];
const Z4 = [1, 11, 33, 37, 39, 56, 57];
const Z5 = [52, 58];

const RAW: Array<[number, string, string]> = [
  [1, "Adrar", "أدرار"],
  [2, "Chlef", "الشلف"],
  [3, "Laghouat", "الأغواط"],
  [4, "Oum El Bouaghi", "أم البواقي"],
  [5, "Batna", "باتنة"],
  [6, "Béjaïa", "بجاية"],
  [7, "Biskra", "بسكرة"],
  [8, "Béchar", "بشار"],
  [9, "Blida", "البليدة"],
  [10, "Bouira", "البويرة"],
  [11, "Tamanrasset", "تمنراست"],
  [12, "Tébessa", "تبسة"],
  [13, "Tlemcen", "تلمسان"],
  [14, "Tiaret", "تيارت"],
  [15, "Tizi Ouzou", "تيزي وزو"],
  [16, "Alger", "الجزائر"],
  [17, "Djelfa", "الجلفة"],
  [18, "Jijel", "جيجل"],
  [19, "Sétif", "سطيف"],
  [20, "Saïda", "سعيدة"],
  [21, "Skikda", "سكيكدة"],
  [22, "Sidi Bel Abbès", "سيدي بلعباس"],
  [23, "Annaba", "عنابة"],
  [24, "Guelma", "قالمة"],
  [25, "Constantine", "قسنطينة"],
  [26, "Médéa", "المدية"],
  [27, "Mostaganem", "مستغانم"],
  [28, "M'Sila", "المسيلة"],
  [29, "Mascara", "معسكر"],
  [30, "Ouargla", "ورقلة"],
  [31, "Oran", "وهران"],
  [32, "El Bayadh", "البيض"],
  [33, "Illizi", "إليزي"],
  [34, "Bordj Bou Arreridj", "برج بوعريريج"],
  [35, "Boumerdès", "بومرداس"],
  [36, "El Tarf", "الطارف"],
  [37, "Tindouf", "تندوف"],
  [38, "Tissemsilt", "تيسمسيلت"],
  [39, "El Oued", "الوادي"],
  [40, "Khenchela", "خنشلة"],
  [41, "Souk Ahras", "سوق أهراس"],
  [42, "Tipaza", "تيبازة"],
  [43, "Mila", "ميلة"],
  [44, "Aïn Defla", "عين الدفلى"],
  [45, "Naâma", "النعامة"],
  [46, "Aïn Témouchent", "عين تموشنت"],
  [47, "Ghardaïa", "غرداية"],
  [48, "Relizane", "غليزان"],
  [49, "El M'Ghair", "المغير"],
  [50, "El Meniaa", "المنيعة"],
  [51, "Ouled Djellal", "أولاد جلال"],
  [52, "Bordj Baji Mokhtar", "برج باجي مختار"],
  [53, "Béni Abbès", "بني عباس"],
  [54, "Timimoun", "تيميمون"],
  [55, "Touggourt", "تقرت"],
  [56, "Djanet", "جانت"],
  [57, "In Salah", "عين صالح"],
  [58, "In Guezzam", "عين قزام"],
];

const zoneOf = (code: number): Wilaya["zone"] => {
  if (Z1.includes(code)) return 1;
  if (Z2.includes(code)) return 2;
  if (Z3.includes(code)) return 3;
  if (Z4.includes(code)) return 4;
  if (Z5.includes(code)) return 5;
  return 3;
};

export const WILAYAS: Wilaya[] = RAW.map(([code, fr, ar]) => ({
  code,
  fr,
  ar,
  zone: zoneOf(code),
}));

export const DELIVERY_FEES: Record<Wilaya["zone"], { home: number; desk: number }> = {
  1: { home: 450, desk: 250 },
  2: { home: 600, desk: 350 },
  3: { home: 750, desk: 450 },
  4: { home: 950, desk: 550 },
  5: { home: 1200, desk: 750 },
};

export const getWilaya = (code: number | null | undefined) =>
  WILAYAS.find((w) => w.code === Number(code));

export const deliveryFeeFor = (
  code: number | null | undefined,
  type: "home" | "desk",
): number => {
  const w = getWilaya(code);
  if (!w) return DELIVERY_FEES[2][type];
  return DELIVERY_FEES[w.zone][type];
};
