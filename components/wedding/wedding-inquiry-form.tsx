"use client";

import { useState } from "react";
import { useErrorPopup } from "components/error-popup-provider";
import {
  FieldError,
  FormField,
  formControlClass,
} from "components/forms/field";
import { isValidEmail, isValidPhone, VALIDATION_MESSAGES } from "lib/validation";
import { reportGoogleAdsLeadConversion } from "lib/google-ads";

type Errors = Partial<Record<"name" | "email" | "phone" | "privacy", string>>;

export function WeddingInquiryForm({
  summary,
  total,
}: {
  summary: string;
  total: string;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    weddingDate: "",
    message: "",
    privacy: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const { showError } = useErrorPopup();

  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as keyof Errors];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const next: Errors = {};
    if (!form.name.trim()) next.name = VALIDATION_MESSAGES.required;
    if (!form.email.trim()) next.email = VALIDATION_MESSAGES.required;
    else if (!isValidEmail(form.email)) next.email = VALIDATION_MESSAGES.email;
    if (!form.phone.trim()) next.phone = VALIDATION_MESSAGES.required;
    else if (!isValidPhone(form.phone)) next.phone = VALIDATION_MESSAGES.phone;
    if (!form.privacy) next.privacy = VALIDATION_MESSAGES.privacy;

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    try {
      const messageParts = [
        summary,
        "",
        form.weddingDate.trim() ? `Дата на сватбата: ${form.weddingDate.trim()}` : null,
        form.message.trim() ? `Бележка от двойката: ${form.message.trim()}` : null,
      ].filter(Boolean);

      const response = await fetch("/api/business-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          company: "",
          email: form.email,
          phone: form.phone,
          productType: "Сватбен комплект",
          quantity: total,
          message: messageParts.join("\n"),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Грешка при изпращане на запитването");
      }

      reportGoogleAdsLeadConversion();
      setSuccess(true);
      setForm({
        name: "",
        email: "",
        phone: "",
        weddingDate: "",
        message: "",
        privacy: false,
      });
    } catch (err: unknown) {
      showError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-paper-border p-6 shadow-sm md:p-8">
      {success && (
        <div className="mb-4 rounded-lg border border-paper-green bg-paper-accent-bg p-4 text-paper-heading">
          Благодарим Ви! Получихме запитването и ще се свържем с Вас.
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="wedding-name" label="Име" required>
            <input
              id="wedding-name"
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className={formControlClass(!!errors.name, "rounded-xl")}
            />
            <FieldError message={errors.name} />
          </FormField>

          <FormField id="wedding-date" label="Дата на сватбата">
            <input
              id="wedding-date"
              type="text"
              placeholder="напр. 12 юни 2027"
              value={form.weddingDate}
              onChange={(e) => update("weddingDate", e.target.value)}
              className={formControlClass(false, "rounded-xl")}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="wedding-email" label="Имейл" required>
            <input
              id="wedding-email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className={formControlClass(!!errors.email, "rounded-xl")}
            />
            <FieldError message={errors.email} />
          </FormField>

          <FormField id="wedding-phone" label="Телефон" required>
            <input
              id="wedding-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className={formControlClass(!!errors.phone, "rounded-xl")}
            />
            <FieldError message={errors.phone} />
          </FormField>
        </div>

        <FormField id="wedding-message" label="Имена, текст за поканата, въпроси">
          <textarea
            id="wedding-message"
            rows={4}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            className={formControlClass(false, "rounded-xl")}
          />
        </FormField>

        <div className="rounded-xl border border-paper-border bg-paper-accent-bg p-4">
          <span className="mb-2 block text-sm font-medium text-paper-heading">
            Вашият комплект
          </span>
          <pre className="whitespace-pre-wrap font-sans text-sm text-paper-text">
            {summary}
          </pre>
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2">
          <input
            type="checkbox"
            checked={form.privacy}
            onChange={(e) => update("privacy", e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-paper-border text-paper-green focus:ring-paper-green"
          />
          <span className="text-sm text-paper-text">
            Съгласен съм с{" "}
            <a href="/privacy-policy" className="text-paper-green underline">
              политиката за поверителност
            </a>
            .
          </span>
        </label>
        <FieldError message={errors.privacy} />

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full rounded-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Изпращане…" : "Изпрати запитване"}
        </button>
      </form>
    </div>
  );
}
