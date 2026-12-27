import { NextRequest, NextResponse } from "next/server";
import { sendBusinessInquiryEmail } from "lib/email";
import { createContactInquiry } from "lib/supabase/admin-contact-inquiries";
import { isValidEmail, isValidPhone, VALIDATION_MESSAGES } from "lib/validation";

/** Cap on the free-text fields we accept, so the admin list stays readable. */
const MAX_TEXT = 2000;

function trimmed(value: unknown, limit = 200): string {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = trimmed(body.name, 100);
    const email = trimmed(body.email, 120);
    const phone = trimmed(body.phone, 40);
    const weddingDate = trimmed(body.weddingDate, 60);
    const message = trimmed(body.message, MAX_TEXT);
    /** Human-readable summary of the configurator, built on the client. */
    const summary = trimmed(body.summary, MAX_TEXT);

    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: "Име, имейл и телефон са задължителни" },
        { status: 400 },
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: VALIDATION_MESSAGES.email },
        { status: 400 },
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: VALIDATION_MESSAGES.phone },
        { status: 400 },
      );
    }

    const messageParts = [
      weddingDate ? `Дата на сватбата: ${weddingDate}` : null,
      summary || null,
      message ? `\nСъобщение от двойката:\n${message}` : null,
    ].filter((line): line is string => line !== null);

    // Persist first — the inquiry must reach the admin even if email fails.
    await createContactInquiry({
      name,
      email,
      phone,
      subject: "Сватба",
      message: messageParts.join("\n"),
    });

    const result = await sendBusinessInquiryEmail({
      name,
      company: "",
      email,
      phone,
      productType: "Сватбен комплект",
      quantity: "",
      message: messageParts.join("\n"),
    });

    if (!result.success) {
      console.warn(
        "Wedding inquiry saved, but email notification failed:",
        result.error,
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error processing wedding inquiry:", error);
    return NextResponse.json(
      { error: "Грешка при изпращане на запитването. Моля, опитайте отново." },
      { status: 500 },
    );
  }
}
