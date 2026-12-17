import { getAllOrders, isPaidRevenueOrder } from "lib/supabase/orders";

const TIME_ZONE = "Europe/Sofia";

export interface DailySalesOrder {
  date: string;
  paymentMethod: string;
  total: number;
  orderRef: string;
}

export interface DailySalesReport {
  /** Report date in dd.MM.yyyy, Sofia time. */
  dateLabel: string;
  /** Month label in MM.yyyy, Sofia time. */
  monthLabel: string;
  dayCount: number;
  dayTotal: number;
  monthCount: number;
  monthTotal: number;
  dayOrders: DailySalesOrder[];
}

/** yyyy-MM-dd for a date, in Sofia time. */
function sofiaDayKey(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** dd.MM.yyyy for a yyyy-MM-dd key. */
function toDisplayDate(dayKey: string): string {
  const [year, month, day] = dayKey.split("-");
  return `${day}.${month}.${year}`;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: "наложен платеж",
  card: "карта",
  bank_transfer: "банков път",
};

function paymentLabel(method: string | null | undefined): string {
  if (!method) return "друго";
  return PAYMENT_METHOD_LABELS[method] ?? method;
}

function formatAmount(value: number): string {
  return value.toFixed(2);
}

/**
 * Collect paid site orders for a given day and for the month that day belongs to.
 * "Paid" follows the same rule as the admin dashboard: card payments marked paid,
 * and cash-on-delivery orders that have been delivered.
 */
export async function buildDailySalesReport(
  reference: Date = new Date(),
): Promise<DailySalesReport> {
  const orders = await getAllOrders();

  const dayKey = sofiaDayKey(reference);
  const monthKey = dayKey.slice(0, 7);

  const paid = orders.filter((order) => isPaidRevenueOrder(order));

  const monthOrders = paid.filter(
    (order) => sofiaDayKey(order.created_at).slice(0, 7) === monthKey,
  );
  const dayOrders = monthOrders.filter(
    (order) => sofiaDayKey(order.created_at) === dayKey,
  );

  const sum = (list: typeof paid) =>
    list.reduce((total, order) => total + Number(order.total_price || 0), 0);

  const [year, month] = monthKey.split("-");

  return {
    dateLabel: toDisplayDate(dayKey),
    monthLabel: `${month}.${year}`,
    dayCount: dayOrders.length,
    dayTotal: sum(dayOrders),
    monthCount: monthOrders.length,
    monthTotal: sum(monthOrders),
    dayOrders: dayOrders.map((order) => ({
      date: toDisplayDate(sofiaDayKey(order.created_at)),
      paymentMethod: paymentLabel(order.payment_method),
      total: Number(order.total_price || 0),
      orderRef: String(order.id).slice(0, 8),
    })),
  };
}

/**
 * Plain-text body. The layout is deliberately simple and stable so it can be
 * parsed automatically when the figures are copied into the sales spreadsheet.
 */
export function renderDailySalesText(report: DailySalesReport): string {
  const lines: string[] = [];

  lines.push("ДНЕВЕН ОТЧЕТ ПРОДАЖБИ ОТ САЙТА");
  lines.push(`Дата: ${report.dateLabel}`);
  lines.push("");
  lines.push("ЗА ДЕНЯ");
  lines.push(`Платени поръчки: ${report.dayCount}`);
  lines.push(`Обща сума: ${formatAmount(report.dayTotal)} EUR`);
  lines.push("");
  lines.push(`ЗА МЕСЕЦА (${report.monthLabel})`);
  lines.push(`Платени поръчки: ${report.monthCount}`);
  lines.push(`Обща сума: ${formatAmount(report.monthTotal)} EUR`);
  lines.push("");
  lines.push("ДЕТАЙЛИ ЗА ДЕНЯ");

  if (report.dayOrders.length === 0) {
    lines.push("няма платени поръчки за деня");
  } else {
    for (const order of report.dayOrders) {
      lines.push(
        `${order.date} | ${order.paymentMethod} | ${formatAmount(order.total)} EUR | ${order.orderRef}`,
      );
    }
  }

  lines.push("");
  lines.push("---");
  lines.push(
    "Автоматичен отчет от PaperOK. Сумите включват доставката и следват правилото на админ панела: карта със статус платено и наложен платеж при доставена поръчка.",
  );

  return lines.join("\n");
}

export function renderDailySalesSubject(report: DailySalesReport): string {
  return `Дневен отчет продажби ${report.dateLabel} — ${formatAmount(report.dayTotal)} EUR`;
}
