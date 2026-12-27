"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  FORMATS,
  ITEMS,
  MIN_QUANTITY,
  formatPrice,
  itemQuantity,
  tierLabel,
  unitPrice,
  type WeddingFormat,
} from "lib/wedding/constants";
import { WeddingInquiryForm } from "components/wedding/wedding-inquiry-form";

export type WeddingDesign = {
  id: string;
  title: string;
  imageUrl: string;
};

type Line = {
  key: string;
  title: string;
  size: string;
  note: string;
  quantity: number;
  billedQuantity: number;
  unit: number;
  total: number;
  twoSided: boolean;
};

export function WeddingConfigurator({ designs }: { designs: WeddingDesign[] }) {
  const [designId, setDesignId] = useState<string>(designs[0]?.id ?? "");
  const [guests, setGuests] = useState<number>(70);
  const [formatKey, setFormatKey] = useState<WeddingFormat["key"]>("a6");
  const [twoSided, setTwoSided] = useState(false);
  const [off, setOff] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of ITEMS) if (!item.defaultOn) initial[item.key] = true;
    return initial;
  });
  const [custom, setCustom] = useState<Record<string, number>>({});

  const format = FORMATS.find((f) => f.key === formatKey) ?? FORMATS[0]!;
  const design = designs.find((d) => d.id === designId);

  const lines = useMemo<Line[]>(() => {
    return ITEMS.filter((item) => !off[item.key]).map((item) => {
      const auto = itemQuantity(item, guests);
      const quantity = custom[item.key] ?? auto;
      // Отпечатаните артикули се произвеждат от минимален тираж.
      const billedQuantity =
        item.fixedPrice != null ? quantity : Math.max(quantity, MIN_QUANTITY);
      const unit = unitPrice(item, billedQuantity, format, twoSided);
      return {
        key: item.key,
        title: item.title,
        size: item.usesFormat ? `${format.label} · ${format.size}` : item.size,
        note: item.note,
        quantity,
        billedQuantity,
        unit,
        total: unit * billedQuantity,
        twoSided: twoSided && !!item.canBeTwoSided,
      };
    });
  }, [off, custom, guests, format, twoSided]);

  const total = lines.reduce((sum, line) => sum + line.total, 0);
  const perGuest = guests > 0 ? total / guests : 0;

  const summary = useMemo(() => {
    const head = [
      `Дизайн: ${design?.title ?? "—"}`,
      `Брой гости: ${guests}`,
      `Формат на поканата: ${format.label} (${format.size})`,
      `Печат: ${twoSided ? "двустранен" : "едностранен"}`,
      "",
    ];
    const body = lines.map(
      (line) =>
        `${line.title} (${line.size}) — ${line.billedQuantity} бр. × ${formatPrice(line.unit)} = ${formatPrice(line.total)}`,
    );
    return [...head, ...body, "", `Общо: ${formatPrice(total)}`].join("\n");
  }, [design, guests, format, twoSided, lines, total]);

  return (
    <div className="space-y-12">
      {designs.length > 0 && (
        <section>
          <h2 className="font-heading text-2xl font-bold text-paper-heading">
            1. Изберете дизайн
          </h2>
          <p className="mt-2 text-paper-muted">
            Всички артикули в комплекта се отпечатват в един и същ дизайн.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {designs.map((item) => {
              const active = item.id === designId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDesignId(item.id)}
                  aria-pressed={active}
                  className={`group overflow-hidden rounded-2xl text-left transition ${
                    active
                      ? "ring-2 ring-paper-green"
                      : "ring-1 ring-paper-border hover:ring-paper-green"
                  }`}
                >
                  <div className="relative aspect-[3/4] bg-paper-accent-bg">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        sizes="(min-width: 1024px) 20vw, 45vw"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="px-3 py-2 text-sm text-paper-text">
                    {item.title}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-paper-muted">
            Нито един от дизайните не е за вас?{" "}
            <Link href="/ai-design" className="text-paper-green underline">
              Създайте свой с нашия помощник
            </Link>
            .
          </p>
        </section>
      )}

      <section>
        <h2 className="font-heading text-2xl font-bold text-paper-heading">
          {designs.length > 0 ? "2." : "1."} Вашата сватба
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-paper-heading">
              Брой гости
            </span>
            <input
              type="number"
              min={10}
              max={500}
              value={guests}
              onChange={(e) =>
                setGuests(Math.max(10, Math.min(500, Number(e.target.value) || 0)))
              }
              className="w-full rounded-xl border border-paper-border bg-white px-4 py-3 text-paper-text focus:border-paper-green focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-paper-heading">
              Формат на поканата
            </span>
            <select
              value={formatKey}
              onChange={(e) =>
                setFormatKey(e.target.value as WeddingFormat["key"])
              }
              className="w-full rounded-xl border border-paper-border bg-white px-4 py-3 text-paper-text focus:border-paper-green focus:outline-none"
            >
              {FORMATS.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label} — {f.size}
                </option>
              ))}
            </select>
          </label>

          <div className="block">
            <span className="mb-2 block text-sm font-medium text-paper-heading">
              Печат
            </span>
            <div className="flex h-[50px] items-center gap-3 rounded-xl border border-paper-border bg-white px-4">
              <input
                id="two-sided"
                type="checkbox"
                checked={twoSided}
                onChange={(e) => setTwoSided(e.target.checked)}
                className="h-4 w-4 rounded border-paper-border text-paper-green focus:ring-paper-green"
              />
              <label
                htmlFor="two-sided"
                className="cursor-pointer text-sm text-paper-text"
              >
                Двустранен
              </label>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-heading text-2xl font-bold text-paper-heading">
          {designs.length > 0 ? "3." : "2."} Какво влиза в комплекта
        </h2>
        <p className="mt-2 text-paper-muted">
          Броевете се изчисляват спрямо гостите, но можете да ги промените.
        </p>

        <div className="mt-6 overflow-hidden rounded-2xl border border-paper-border">
          {ITEMS.map((item) => {
            const on = !off[item.key];
            const line = lines.find((l) => l.key === item.key);
            const auto = itemQuantity(item, guests);
            return (
              <div
                key={item.key}
                className="flex flex-wrap items-center gap-4 border-b border-paper-border px-4 py-4 last:border-b-0"
              >
                <input
                  id={`item-${item.key}`}
                  type="checkbox"
                  checked={on}
                  onChange={(e) =>
                    setOff((prev) => ({ ...prev, [item.key]: !e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-paper-border text-paper-green focus:ring-paper-green"
                />
                <label
                  htmlFor={`item-${item.key}`}
                  className="min-w-[180px] flex-1 cursor-pointer"
                >
                  <span className="block font-medium text-paper-heading">
                    {item.title}
                  </span>
                  <span className="block text-sm text-paper-muted">
                    {item.usesFormat
                      ? `${format.label} · ${format.size}`
                      : item.size}
                    {" · "}
                    {item.note}
                  </span>
                </label>

                <input
                  type="number"
                  min={1}
                  max={1000}
                  disabled={!on}
                  value={custom[item.key] ?? auto}
                  onChange={(e) =>
                    setCustom((prev) => ({
                      ...prev,
                      [item.key]: Math.max(
                        1,
                        Math.min(1000, Number(e.target.value) || 1),
                      ),
                    }))
                  }
                  aria-label={`Брой — ${item.title}`}
                  className="w-24 rounded-xl border border-paper-border bg-white px-3 py-2 text-paper-text disabled:opacity-40 focus:border-paper-green focus:outline-none"
                />

                <div className="w-32 text-right">
                  {on && line ? (
                    <>
                      <span className="block font-medium text-paper-heading">
                        {formatPrice(line.total)}
                      </span>
                      <span className="block text-xs text-paper-muted">
                        {formatPrice(line.unit)} / бр.
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-paper-muted">—</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-sm text-paper-muted">
          Минимален тираж на отпечатан артикул — {MIN_QUANTITY} бр. При
          по-малко количество цената се изчислява за {MIN_QUANTITY} бр.{" "}
          {tierLabel(Math.max(Math.ceil(guests / 2), MIN_QUANTITY))} за поканите.
        </p>
      </section>

      <section className="rounded-2xl border border-paper-green bg-paper-accent-bg p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="block text-sm text-paper-muted">Общо за комплекта</span>
            <span className="font-heading block text-4xl font-bold text-paper-heading">
              {formatPrice(total)}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-sm text-paper-muted">На гост</span>
            <span className="block text-xl font-medium text-paper-heading">
              {formatPrice(perGuest)}
            </span>
          </div>
        </div>
        <p className="mt-4 text-sm text-paper-muted">
          Цената е ориентировъчна и важи за избраните формати и количества. С
          ДДС. Доставката със Спиди се изчислява при поръчката.
        </p>
      </section>

      <section>
        <h2 className="font-heading text-2xl font-bold text-paper-heading">
          {designs.length > 0 ? "4." : "3."} Изпратете запитване
        </h2>
        <p className="mt-2 text-paper-muted">
          Ще получите имейл с потвърждение и макет за одобрение, преди да
          отпечатаме каквото и да било.
        </p>
        <div className="mt-6">
          <WeddingInquiryForm summary={summary} total={formatPrice(total)} />
        </div>
      </section>
    </div>
  );
}
