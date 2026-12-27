// Сватбен комплект от семенна хартия.
// Цените са за един брой и падат на стъпки според тиража, защото сватбените
// тиражи са малки. Стъпките са 25–49 / 50–99 / 100–199 / 200+.

export const WEDDING_COLLECTION = "svatbeni-pokani";

export const MIN_QUANTITY = 25;

export type Tier = [number, number, number, number];

export function tierIndex(qty: number): 0 | 1 | 2 | 3 {
  if (qty < 50) return 0;
  if (qty < 100) return 1;
  if (qty < 200) return 2;
  return 3;
}

export function tierLabel(qty: number): string {
  const labels = [
    "цена за 25–49 бр.",
    "цена за 50–99 бр.",
    "цена за 100–199 бр.",
    "цена за 200+ бр.",
  ];
  return labels[tierIndex(qty)]!;
}

// Доплащане за двустранен печат. Не е постоянен процент: при малък тираж
// вторият цвят тежи много повече, защото хартията е малка част от цената.
const TWO_SIDED: Tier = [1.6, 1.43, 1.26, 1.19];

export function twoSidedFactor(qty: number): number {
  return TWO_SIDED[tierIndex(qty)]!;
}

export type WeddingFormat = {
  key: "a6" | "a5" | "a4";
  label: string;
  size: string;
  prices: Tier;
};

// Форматите са леко подрязани спрямо стандартните, за да се делят точно на
// лист A3 с 2 мм на кант.
export const FORMATS: WeddingFormat[] = [
  { key: "a6", label: "A6", size: "100 × 143 мм", prices: [2.6, 2.2, 1.8, 1.5] },
  { key: "a5", label: "A5", size: "142 × 203 мм", prices: [2.9, 2.5, 2.1, 1.8] },
  { key: "a4", label: "A4", size: "200 × 285 мм", prices: [3.4, 2.95, 2.55, 2.2] },
];

export type WeddingItem = {
  key: string;
  title: string;
  size: string;
  note: string;
  /** Цена на брой по стъпки, или фиксирана цена. */
  prices?: Tier;
  fixedPrice?: number;
  /** Колко броя се смятат спрямо броя гости. */
  quantityFrom: "guests" | "half-guests" | "fixed";
  fixedQuantity?: number;
  /** Форматът се избира от двойката (важи само за поканата). */
  usesFormat?: boolean;
  /** Може да се поръча двустранно. */
  canBeTwoSided?: boolean;
  /** Включено по подразбиране. */
  defaultOn: boolean;
};

export const ITEMS: WeddingItem[] = [
  {
    key: "pokana",
    title: "Покана",
    size: "по избор",
    note: "Една покана на двама гости — двойките получават обща.",
    quantityFrom: "half-guests",
    usesFormat: true,
    canBeTwoSided: true,
    defaultOn: true,
  },
  {
    key: "plik",
    title: "Крафт плик",
    size: "C6",
    note: "Плик към поканата.",
    fixedPrice: 0.7,
    quantityFrom: "half-guests",
    defaultOn: true,
  },
  {
    key: "saveTheDate",
    title: "Save the date",
    size: "70 × 100 мм",
    note: "Малка картичка, която се изпраща по-рано от поканата.",
    prices: [1.3, 1.05, 0.9, 0.8],
    quantityFrom: "half-guests",
    canBeTwoSided: true,
    defaultOn: false,
  },
  {
    key: "ime",
    title: "Картичка с име",
    size: "70 × 100 мм",
    note: "Поставя се на мястото на всеки гост.",
    prices: [1.3, 1.05, 0.9, 0.8],
    quantityFrom: "guests",
    canBeTwoSided: true,
    defaultOn: true,
  },
  {
    key: "menu",
    title: "Меню",
    size: "160 × 90 мм",
    note: "По едно на гост или по едно на маса — вие решавате.",
    prices: [2.7, 2.3, 1.9, 1.6],
    quantityFrom: "guests",
    canBeTwoSided: true,
    defaultOn: true,
  },
  {
    key: "masa",
    title: "Табела за маса",
    size: "200 × 130 мм",
    note: "Номер или име на масата.",
    fixedPrice: 3.4,
    quantityFrom: "fixed",
    fixedQuantity: 8,
    defaultOn: true,
  },
  {
    key: "tabela",
    title: "Разпределителна табела",
    size: "285 × 200 мм",
    note: "Голямата табела с разпределението на гостите по маси.",
    fixedPrice: 6.5,
    quantityFrom: "fixed",
    fixedQuantity: 2,
    defaultOn: true,
  },
  {
    key: "etiket",
    title: "Етикет за бонбониера",
    size: "50 × 70 мм",
    note: "Малък етикет към подаръчето за гостите.",
    prices: [1.2, 0.9, 0.7, 0.6],
    quantityFrom: "guests",
    defaultOn: false,
  },
];

export function itemQuantity(item: WeddingItem, guests: number): number {
  if (item.quantityFrom === "guests") return guests;
  if (item.quantityFrom === "half-guests") return Math.ceil(guests / 2);
  return item.fixedQuantity ?? 1;
}

export function unitPrice(
  item: WeddingItem,
  qty: number,
  format: WeddingFormat,
  twoSided: boolean,
): number {
  let price: number;
  if (item.fixedPrice != null) {
    price = item.fixedPrice;
  } else if (item.usesFormat) {
    price = format.prices[tierIndex(qty)]!;
  } else {
    price = (item.prices ?? [0, 0, 0, 0])[tierIndex(qty)]!;
  }
  if (twoSided && item.canBeTwoSided) {
    price = price * twoSidedFactor(qty);
  }
  return price;
}

export function formatPrice(value: number): string {
  return `${value.toFixed(2).replace(".", ",")} €`;
}
