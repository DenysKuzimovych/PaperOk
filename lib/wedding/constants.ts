/**
 * Wedding set — designs, paper types, prices and quantity rules.
 *
 * Prices are final (incl. VAT) per piece and drop by print run.
 * Tiers: 25–49 / 50–99 / 100–199 / 200+ pieces.
 */

export const MIN_RUN = 25;

export const TIER_LABELS = [
  "25–49 бр.",
  "50–99 бр.",
  "100–199 бр.",
  "200+ бр.",
] as const;

/** Index into a price tuple for a given print run. */
export function tierIndex(quantity: number): 0 | 1 | 2 | 3 {
  if (quantity < 50) return 0;
  if (quantity < 100) return 1;
  if (quantity < 200) return 2;
  return 3;
}

type Prices = readonly [number, number, number, number];

/* ---------------------------------- designs --------------------------------- */

export type WeddingDesign = {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  /** Dominant colour of the artwork — tints the page when picked. */
  accent: string;
  /** Very light version of the same colour, used for backgrounds. */
  wash: string;
};

export const WEDDING_DESIGNS: readonly WeddingDesign[] = [
  {
    slug: "polski-cvetya",
    title: "Полски цветя",
    subtitle: "акварелни цветя горе и долу",
    image: "/svatba/polski-cvetya.jpg",
    accent: "#d8918c",
    wash: "#fdeeec",
  },
  {
    slug: "lavandula",
    title: "Лавандула",
    subtitle: "лилаво и зелено, нежно",
    image: "/svatba/lavandula.jpg",
    accent: "#8d7fa6",
    wash: "#f1edf6",
  },
  {
    slug: "maslinova-klonka",
    title: "Маслинова клонка",
    subtitle: "сдържана зелена клонка",
    image: "/svatba/maslinova-klonka.jpg",
    accent: "#6f7d52",
    wash: "#eef1e7",
  },
  {
    slug: "slanchogledi",
    title: "Слънчогледи",
    subtitle: "топло жълто, лятна сватба",
    image: "/svatba/slanchogledi.jpg",
    accent: "#d8ac3c",
    wash: "#fdf3dc",
  },
  {
    slug: "suhi-trevi",
    title: "Сухи треви",
    subtitle: "топли бежови тонове, boho",
    image: "/svatba/suhi-trevi.jpg",
    accent: "#c99468",
    wash: "#f8efe4",
  },
  {
    slug: "morski-motiv",
    title: "Морски мотив",
    subtitle: "раковини и треви от дюни",
    image: "/svatba/morski-motiv.jpg",
    accent: "#7d9bab",
    wash: "#eaf1f5",
  },
  {
    slug: "esenni-lista",
    title: "Есенни листа",
    subtitle: "теракота и охра, за есен",
    image: "/svatba/esenni-lista.jpg",
    accent: "#d4753a",
    wash: "#fcecdf",
  },
  {
    slug: "bozhuri",
    title: "Акварелни божури",
    subtitle: "едри цветя в ъгъла",
    image: "/svatba/bozhuri.jpg",
    accent: "#b0535f",
    wash: "#fbe9ec",
  },
  {
    slug: "sempli-bukvi",
    title: "Семпли букви",
    subtitle: "само типография, без рисунки",
    image: "/svatba/sempli-bukvi.jpg",
    accent: "#9a8470",
    wash: "#f5efe9",
  },
  {
    slug: "zlatna-loza",
    title: "Златна лоза",
    subtitle: "лозова арка в горния край",
    image: "/svatba/zlatna-loza.jpg",
    accent: "#9aa44f",
    wash: "#f3f4e3",
  },
] as const;

/* ----------------------------------- paper ---------------------------------- */

export type PaperKey = "cvetya" | "divi" | "bilki";

export const WEDDING_PAPERS: Record<
  PaperKey,
  { name: string; description: string }
> = {
  cvetya: {
    name: "Хартия с цветя",
    description:
      "Подбрани семена от градински цветя — най-пъстрото поникване.",
  },
  divi: {
    name: "Хартия с диви цветя",
    description:
      "Микс от диворастящи полски цветя — по-естествен, ливаден вид.",
  },
  bilki: {
    name: "Хартия с билки",
    description: "Семена от билки и зелени подправки — за гости, които готвят.",
  },
};

/* ---------------------------------- formats --------------------------------- */

export type FormatKey = "a6" | "a5" | "a4";

export const WEDDING_FORMATS: Record<
  FormatKey,
  { label: string; size: string; prices: Prices; envelope: string | null }
> = {
  a6: {
    label: "A6",
    size: "100 × 143 мм",
    prices: [2.6, 2.2, 1.8, 1.5],
    envelope: "C6",
  },
  a5: {
    label: "A5",
    size: "142 × 203 мм",
    prices: [3.9, 3.3, 2.7, 2.3],
    envelope: "C5",
  },
  a4: {
    label: "A4",
    size: "200 × 285 мм",
    prices: [5.9, 5.0, 4.1, 3.4],
    // No kraft envelope is stocked for A4.
    envelope: null,
  },
};

/* ----------------------------------- items ---------------------------------- */

export type WeddingItemKey =
  | "pokana"
  | "plik"
  | "save_the_date"
  | "ime"
  | "menu"
  | "masa"
  | "tablo"
  | "etiket";

export type WeddingItem = {
  key: WeddingItemKey;
  name: string;
  /** Fixed size label, or null when the size follows the invitation format. */
  size: string | null;
  /** Per-piece price by tier, or a flat price that ignores the run. */
  prices: Prices | null;
  flatPrice: number | null;
  /** Whether the minimum print run applies (printed on our paper). */
  printed: boolean;
  checkedByDefault: boolean;
  description: string;
};

export const WEDDING_ITEMS: readonly WeddingItem[] = [
  {
    key: "pokana",
    name: "Покана",
    size: null,
    prices: null,
    flatPrice: null,
    printed: true,
    checkedByDefault: true,
    description:
      "Основната картичка, която гостът получава — имената Ви, датата, мястото и часът. Броим по една на двойка гости. Гърбът се печата без доплащане.",
  },
  {
    key: "plik",
    name: "Крафт плик",
    size: null,
    prices: null,
    flatPrice: 0.7,
    printed: false,
    checkedByDefault: true,
    description:
      "Крафт пликът, в който слагате поканата — броим по един на покана. За покана A6 слагаме плик C6, за A5 — C5. За формат A4 нямаме плик.",
  },
  {
    key: "save_the_date",
    name: "Save the date",
    size: "70 × 100 мм",
    prices: [1.3, 1.05, 0.9, 0.8],
    flatPrice: null,
    printed: true,
    checkedByDefault: false,
    description:
      "Малка картичка, изпратена месеци преди поканата, за да си запазят гостите датата. Само имена и дата.",
  },
  {
    key: "ime",
    name: "Картичка с име",
    size: "70 × 100 мм",
    prices: [1.3, 1.05, 0.9, 0.8],
    flatPrice: null,
    printed: true,
    checkedByDefault: true,
    description:
      "Стои на масата до чинията и показва на кого е мястото. По една на гост.",
  },
  {
    key: "menu",
    name: "Меню",
    size: "160 × 90 мм",
    prices: [2.7, 2.3, 1.9, 1.6],
    flatPrice: null,
    printed: true,
    checkedByDefault: true,
    description:
      "Списъкът с ястията за вечерята. Слага се на всяка чиния или по едно на двама гости.",
  },
  {
    key: "masa",
    name: "Табела за маса",
    size: "200 × 130 мм",
    prices: null,
    flatPrice: 3.4,
    printed: false,
    checkedByDefault: true,
    description:
      "Номерът или името на масата. Стои изправена в средата — броим по една на маса, около 8 гости на маса.",
  },
  {
    key: "tablo",
    name: "Табло с настаняването",
    size: "285 × 200 мм",
    prices: null,
    flatPrice: 6.5,
    printed: false,
    checkedByDefault: true,
    description:
      "Голямото табло на входа, на което гостите намират на коя маса сядат. Едно стига; при над 150 гости слагаме две.",
  },
  {
    key: "etiket",
    name: "Етикет за бонбониера",
    size: "50 × 70 мм",
    prices: [1.2, 0.9, 0.7, 0.6],
    flatPrice: null,
    printed: true,
    checkedByDefault: false,
    description:
      "Малкият етикет за бонбониерата или подаръчето на госта. Връзва се с панделка или се лепи отгоре.",
  },
] as const;

/* --------------------------------- quantities -------------------------------- */

/** Suggested quantity for an item, derived from the guest count. */
export function suggestedQuantity(
  key: WeddingItemKey,
  guests: number,
): number {
  switch (key) {
    // One invitation (and one envelope) per couple of guests.
    case "pokana":
      return Math.ceil(guests / 2);
    case "plik":
      return Math.max(Math.ceil(guests / 2), MIN_RUN);
    case "save_the_date":
      return Math.ceil(guests / 2);
    // Roughly eight guests per table.
    case "masa":
      return Math.max(1, Math.ceil(guests / 8));
    case "tablo":
      return guests > 150 ? 2 : 1;
    // One per guest.
    default:
      return guests;
  }
}

export type WeddingLine = {
  key: WeddingItemKey;
  name: string;
  size: string;
  /** What the couple asked for. */
  quantity: number;
  /** What we actually print and charge (minimum run applies). */
  billedQuantity: number;
  unitPrice: number;
  total: number;
};

export type CalculatorState = {
  guests: number;
  format: FormatKey;
  /** Items the couple switched off. */
  disabled: Partial<Record<WeddingItemKey, boolean>>;
  /** Quantities the couple typed in by hand. */
  quantities: Partial<Record<WeddingItemKey, number>>;
};

/** Whether an item can be ordered at all with the chosen format. */
export function isItemAvailable(
  key: WeddingItemKey,
  format: FormatKey,
): boolean {
  if (key === "plik") return WEDDING_FORMATS[format].envelope !== null;
  return true;
}

export function buildLines(state: CalculatorState): WeddingLine[] {
  const format = WEDDING_FORMATS[state.format];
  const lines: WeddingLine[] = [];

  for (const item of WEDDING_ITEMS) {
    if (!isItemAvailable(item.key, state.format)) continue;
    if (state.disabled[item.key]) continue;

    const quantity =
      state.quantities[item.key] ?? suggestedQuantity(item.key, state.guests);
    const billedQuantity = item.printed
      ? Math.max(quantity, MIN_RUN)
      : quantity;

    const unitPrice =
      item.flatPrice ??
      (item.prices ?? format.prices)[tierIndex(billedQuantity)]!;

    lines.push({
      key: item.key,
      name: item.name,
      size:
        item.key === "plik"
          ? (format.envelope ?? "")
          : (item.size ?? `${format.label} · ${format.size}`),
      quantity,
      billedQuantity,
      unitPrice,
      total: unitPrice * billedQuantity,
    });
  }

  return lines;
}

export function linesTotal(lines: WeddingLine[]): number {
  return lines.reduce((sum, line) => sum + line.total, 0);
}

export function formatPrice(value: number): string {
  return `${value.toFixed(2).replace(".", ",")} €`;
}
