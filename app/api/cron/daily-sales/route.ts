import {
  buildDailySalesReport,
  renderDailySalesSubject,
  renderDailySalesText,
} from "lib/daily-sales-report";
import { sendDailySalesReport } from "lib/email";
import { NextRequest, NextResponse } from "next/server";

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;

  const auth = request.headers.get("authorization");
  if (auth === `Bearer ${secret}`) return true;

  return request.headers.get("x-cron-secret") === secret;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const report = await buildDailySalesReport();
    const result = await sendDailySalesReport({
      subject: renderDailySalesSubject(report),
      text: renderDailySalesText(report),
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      date: report.dateLabel,
      dayCount: report.dayCount,
      dayTotal: report.dayTotal,
      monthCount: report.monthCount,
      monthTotal: report.monthTotal,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Daily sales report failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
