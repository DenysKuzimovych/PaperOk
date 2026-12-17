import { buildDailySalesReport } from "lib/daily-sales-report";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Read-only sales figures for the owner's own reporting.
 * Guarded by STATS_TOKEN, passed as ?key= so it can be read by tools that
 * cannot set request headers. The token is separate from CRON_SECRET so that
 * leaking it cannot trigger any cron job.
 */
function isAuthorized(request: NextRequest): boolean {
  const token = process.env.STATS_TOKEN?.trim();
  if (!token) return false;

  const key = request.nextUrl.searchParams.get("key")?.trim();
  return key === token;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const report = await buildDailySalesReport();

    return NextResponse.json(
      {
        date: report.dateLabel,
        month: report.monthLabel,
        day: {
          count: report.dayCount,
          total: Number(report.dayTotal.toFixed(2)),
        },
        month_to_date: {
          count: report.monthCount,
          total: Number(report.monthTotal.toFixed(2)),
        },
        day_orders: report.dayOrders.map((order) => ({
          date: order.date,
          payment_method: order.paymentMethod,
          total: Number(order.total.toFixed(2)),
          ref: order.orderRef,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to build sales figures";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
