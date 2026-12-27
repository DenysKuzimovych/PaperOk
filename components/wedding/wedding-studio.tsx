"use client";

import Image from "next/image";
import clsx from "clsx";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { useErrorPopup } from "components/error-popup-provider";
import {
  FieldError,
  formControlClass,
  formSelectClass,
} from "components/forms/field";
import {
  buildLines,
  formatPrice,
  isItemAvailable,
  linesTotal,
  MIN_RUN,
  suggestedQuantity,
  TIER_LABELS,
  tierIndex,
  WEDDING_DESIGNS,
  WEDDING_FORMATS,
  WEDDING_ITEMS,
  WEDDING_PAPERS,
  type CalculatorState,
  type FormatKey,
  type PaperKey,
  type WeddingItemKey,
} from "lib/wedding/constants";
import {
  hasFieldErrors,
  validateWeddingInquiryForm,
  type FieldErrors,
  type WeddingFields,
} from "lib/validation";

type Route = "ready" | "own" | "idea";

const MIN_GUESTS = 10;
const MAX_GUESTS = 500;

/** Darkens an accent so small text keeps enough contrast on cream. */
function inkOf(hex: string): string {
  const parts = hex.replace("#", "").match(/.{2}/g);
  if (!parts) return "#403B32";
  const dark = [0x33, 0x2c, 0x24];
  const mixed = parts.map((part, index) =>
    Math.round(parseInt(part, 16) * 0.52 + dark[index]! * 0.48)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${mixed.join("")}`;
}

export function WeddingStudio() {
  const [designIndex, setDesignIndex] = useState(0);
  const [route, setRoute] = useState<Route>("ready");
  const [idea, setIdea] = useState("");
  const [coupleNames, setCoupleNames] = useState("");
  const [fileName, setFileName] = useState("");
  const [paper, setPaper] = useState<PaperKey>("cvetya");
  const [state, setState] = useState<CalculatorState>({
    guests: 70,
    format: "a6",
    disabled: { save_the_date: true, etiket: true },
    quantities: {},
  });
  const [openTip, setOpenTip] = useState<WeddingItemKey | null>(null);
  /** Live generation through the same endpoint as /ai-design. */
  const [draft, setDraft] = useState<{
    sessionId: string;
    projectId: string;
    attemptsUsed: number;
    imageUrl: string | null;
    busy: boolean;
    error: string | null;
  }>({
    sessionId: "",
    projectId: "",
    attemptsUsed: 0,
    imageUrl: null,
    busy: false,
    error: null,
  });

  const generateDraft = async () => {
    const text = idea.trim();
    if (text.length < 5) {
      setDraft((prev) => ({
        ...prev,
        error: "Опишете идеята си — поне няколко думи.",
      }));
      return;
    }
    const sessionId =
      draft.sessionId ||
      `svatba_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

    setDraft((prev) => ({ ...prev, sessionId, busy: true, error: null }));
    try {
      const response = await fetch("/api/ai-design/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          projectId: draft.projectId || undefined,
          formatId: state.format.toUpperCase(),
          idea: `Сватбена покана. ${text}`,
          exactText: coupleNames.trim(),
          styles: ["watercolor"],
          backOption: "planting",
          withFrame: false,
          attemptsUsed: draft.attemptsUsed,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Грешка при генериране");

      const variants = Array.isArray(data.variants) ? data.variants : [];
      const picked =
        variants.find((v: { id: string }) => v.id === data.selectedVariantId) ??
        variants[variants.length - 1];

      setDraft({
        sessionId,
        projectId: data.projectId || "",
        attemptsUsed: Number(data.attemptsUsed) || draft.attemptsUsed + 1,
        imageUrl: picked?.previewUrl || picked?.imageUrl || null,
        busy: false,
        error: null,
      });
    } catch (error) {
      setDraft((prev) => ({
        ...prev,
        busy: false,
        error:
          error instanceof Error
            ? error.message
            : "Грешка при генериране на дизайна.",
      }));
    }
  };

  const design = WEDDING_DESIGNS[designIndex]!;
  const format = WEDDING_FORMATS[state.format];
  const lines = useMemo(() => buildLines(state), [state]);
  const total = linesTotal(lines);

  const palette = {
    "--acc": design.accent,
    "--acc-ink": inkOf(design.accent),
    "--wash": design.wash,
  } as CSSProperties;

  const designLabel =
    route === "ready"
      ? `готов дизайн · ${design.title}`
      : route === "own"
        ? `собствен файл${fileName ? ` · ${fileName}` : ""}`
        : `по Ваше описание${idea.trim() ? ` · ${idea.trim()}` : " (още не е описано)"}${
          draft.imageUrl ? `\nСкица: ${draft.imageUrl}` : ""
        }`;

  const summary = useMemo(() => {
    if (lines.length === 0) {
      return "Все още не са избрани артикули от комплекта.";
    }
    return [
      `Дизайн: ${designLabel}`,
      `Хартия: ${WEDDING_PAPERS[paper].name}`,
      `Гости: ${state.guests} · покана ${format.label} · гръб на поканата: да`,
      "",
      ...lines.map(
        (line) =>
          `${line.name} — ${line.billedQuantity} бр. × ${formatPrice(line.unitPrice)} = ${formatPrice(line.total)}`,
      ),
      "",
      `Общо: ${formatPrice(total)}`,
    ].join("\n");
  }, [lines, designLabel, paper, state.guests, format.label, total]);

  const setGuests = (raw: string) => {
    const value = Number(raw);
    if (raw === "" || Number.isNaN(value)) return;
    setState((prev) => ({
      ...prev,
      guests: Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, value)),
      quantities: {},
    }));
  };

  const tierLabel =
    TIER_LABELS[tierIndex(Math.max(Math.ceil(state.guests / 2), MIN_RUN))]!;

  return (
    <div style={palette}>
      {/* ----------------------------- step 1: design ---------------------------- */}
      <section id="dizayn" className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--acc-ink)]">
              Стъпка 1
            </span>
            <h2 className="mt-3 font-serif text-3xl text-paper-heading sm:text-4xl">
              Откъде тръгва дизайнът
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-paper-muted">
              Три пътя, един резултат — целият комплект излиза в един и същ
              дизайн.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {(
              [
                {
                  id: "ready",
                  title: "Наш готов дизайн",
                  text: `${WEDDING_DESIGNS.length === 10 ? "Десет" : WEDDING_DESIGNS.length} колекции, изработени за хартия със семена. Сменяме само имената, датата и мястото.`,
                  action: "Разгледайте долу",
                },
                {
                  id: "own",
                  title: "Вашият дизайн",
                  text: "Имате макет от дизайнер? Печатаме по него. Приемаме PDF, AI, PNG или JPEG.",
                  action: "Качете файл",
                },
                {
                  id: "idea",
                  title: "По Ваша идея",
                  text: "Описвате с две изречения как си представяте поканата. Ние я рисуваме и Ви я пращаме за одобрение — дизайнът е включен в цената.",
                  action: "Опишете идеята си",
                },
              ] as const
            ).map((card) => (
              <div
                key={card.id}
                className={clsx(
                  "rounded-lg border bg-paper-white p-7 transition-all",
                  route === card.id
                    ? "border-[var(--acc)] shadow-[0_0_0_1px_var(--acc)]"
                    : "border-paper-border hover:-translate-y-0.5 hover:shadow-[var(--paper-shadow)]",
                )}
              >
                <h3 className="font-serif text-xl text-paper-heading">
                  {card.title}
                </h3>
                <p className="mt-2 text-paper-muted">{card.text}</p>
                <button
                  type="button"
                  onClick={() => setRoute(card.id)}
                  className="mt-5 border-b border-[var(--acc-ink)] pb-0.5 text-sm font-medium uppercase tracking-wide text-[var(--acc-ink)]"
                >
                  {card.action}
                </button>
              </div>
            ))}
          </div>

          {route === "own" && (
            <div className="mt-6 rounded-lg border border-[var(--acc)] bg-paper-white p-6">
              <h3 className="font-serif text-lg text-paper-heading">
                Качете своя файл
              </h3>
              <p className="mt-1.5 text-paper-muted">
                Най-добре PDF с 2 мм на кант. Ако файлът е голям, пратете го на{" "}
                <a className="underline" href="mailto:paperok.info@gmail.com">
                  paperok.info@gmail.com
                </a>{" "}
                — ще го свържем със запитването Ви.
              </p>
              <label className="mt-4 block cursor-pointer rounded-md border border-dashed border-paper-border bg-paper-surface-muted p-6 text-center text-paper-muted">
                <input
                  type="file"
                  accept=".pdf,.ai,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(event) =>
                    setFileName(event.target.files?.[0]?.name ?? "")
                  }
                />
                {fileName || "Изберете файл или го пуснете тук"}
              </label>
            </div>
          )}

          {route === "idea" && (
            <div className="mt-6 rounded-lg border border-[var(--acc)] bg-paper-white p-6">
              <h3 className="font-serif text-lg text-paper-heading">
                Опишете идеята си
              </h3>
              <p className="mt-1.5 text-paper-muted">
                Две изречения стигат: какви цветя, какви цветове, къде да стоят.
                Дизайнът е включен в цената на поканите.
              </p>
              <textarea
                rows={3}
                value={idea}
                onChange={(event) => setIdea(event.target.value)}
                aria-label="Опишете идеята си за дизайн"
                placeholder="Напр.: акварелни хортензии в меко синьо и бяло, малък букет долу вдясно, чист бял фон."
                className={formControlClass(false, "mt-4")}
              />
              <label
                htmlFor="svatba-couple"
                className="mt-4 block text-sm font-medium uppercase tracking-wide text-paper-heading"
              >
                Имена и дата върху поканата
              </label>
              <input
                id="svatba-couple"
                value={coupleNames}
                onChange={(event) => setCoupleNames(event.target.value)}
                placeholder="Елена и Петър · 22 май 2027"
                maxLength={80}
                className={formControlClass(false, "mt-1.5")}
              />

              <div className="mt-5 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={generateDraft}
                  disabled={draft.busy || draft.attemptsUsed >= 3}
                  className="rounded-full bg-paper-green px-7 py-3 font-medium text-white transition-colors hover:bg-paper-green-hover disabled:opacity-60"
                >
                  {draft.busy
                    ? "Рисуваме…"
                    : draft.imageUrl
                      ? "Създай отново"
                      : "Създай дизайн"}
                </button>
                <span className="text-sm text-paper-muted">
                  {draft.attemptsUsed >= 3
                    ? "Опитите свършиха. Изпратете запитване и ще продължим заедно."
                    : `Остават ${3 - draft.attemptsUsed} опита. Нищо не се плаща на тази стъпка.`}
                </span>
              </div>

              {draft.error && (
                <p
                  role="alert"
                  className="mt-3 rounded-md border border-amber-300/80 bg-amber-50 px-3 py-2 text-sm text-amber-950"
                >
                  {draft.error}
                </p>
              )}

              {draft.imageUrl && (
                <div className="mt-6 flex flex-wrap items-start gap-6">
                  <Image
                    src={draft.imageUrl}
                    alt="Вашият дизайн"
                    width={400}
                    height={590}
                    unoptimized
                    className="h-auto w-48 shrink-0 bg-paper-surface-muted"
                  />
                  <div className="min-w-[230px] flex-1">
                    <p className="text-paper-text">
                      Харесва ли Ви? Поправете описанието и създайте отново или
                      продължете с този дизайн — ще го доработим за печат върху
                      нашата хартия.
                    </p>
                    <a
                      href="#zapitvane"
                      className="mt-4 inline-block rounded-full bg-paper-green px-7 py-3 font-medium text-white transition-colors hover:bg-paper-green-hover"
                    >
                      Продължете с този
                    </a>
                  </div>
                </div>
              )}

              <p className="mt-4 text-sm text-paper-muted">
                Това е първа скица. Преди печат я доработваме за хартия със
                семена и Ви я пращаме за одобрение — нищо не плащате преди да я
                харесате.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------- gallery -------------------------------- */}
      <section className="pb-16 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--acc-ink)]">
              Готовите колекции
            </span>
            <p className="mx-auto mt-3 max-w-xl text-paper-muted">
              Изберете една — цялата страница се оцветява в нейните тонове, за
              да усетите как ще изглежда сватбата Ви.
            </p>
          </div>

          <div className="relative mt-9">
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[min(1000px,92vw)] -translate-x-1/2 opacity-20 blur-3xl transition-colors duration-700"
              style={{
                background:
                  "radial-gradient(ellipse 50% 50% at 50% 40%, var(--acc) 0%, transparent 68%)",
              }}
            />
            <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {WEDDING_DESIGNS.map((item, index) => {
                const active = index === designIndex;
                return (
                  <li key={item.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        setDesignIndex(index);
                        setRoute("ready");
                      }}
                      aria-pressed={active}
                      className="group w-full text-left"
                    >
                      <span
                        className={clsx(
                          "block overflow-hidden bg-paper-surface-muted transition-transform duration-300",
                          active
                            ? "shadow-[0_16px_30px_-12px_var(--acc)]"
                            : "group-hover:-translate-y-1 group-hover:shadow-[var(--paper-shadow-lg)]",
                        )}
                      >
                        <Image
                          src={item.image}
                          alt={`Сватбена покана «${item.title}»`}
                          width={660}
                          height={974}
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 240px"
                          className="h-auto w-full"
                        />
                      </span>
                      <span className="mt-3 flex items-baseline justify-between gap-2.5">
                        <span
                          className={clsx(
                            "text-sm",
                            active
                              ? "font-medium text-[var(--acc-ink)]"
                              : "text-paper-heading",
                          )}
                        >
                          {active ? "✓ " : ""}
                          {item.title}
                        </span>
                        <span className="max-w-[52%] text-right text-xs text-paper-muted">
                          {item.subtitle}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------- step 2: the set --------------------------- */}
      <section
        id="smetka"
        className="py-16 transition-colors duration-700 sm:py-20"
        style={{ backgroundColor: "var(--wash)" }}
      >
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--acc-ink)]">
              Стъпка 2
            </span>
            <h2 className="mt-3 font-serif text-3xl text-paper-heading sm:text-4xl">
              Сглобете комплекта
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-paper-muted">
              Броевете се пресмятат спрямо гостите — променете ги, ако Ви трябва
              друго. Посочете кръгчето до всеки артикул, за да видите какво е.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="svatba-guests"
                className="mb-2 block text-sm font-medium uppercase tracking-wide text-paper-heading"
              >
                Брой гости
              </label>
              <input
                id="svatba-guests"
                type="number"
                min={MIN_GUESTS}
                max={MAX_GUESTS}
                value={state.guests}
                onChange={(event) => setGuests(event.target.value)}
                onBlur={(event) => {
                  event.target.value = String(state.guests);
                }}
                className={formControlClass()}
              />
            </div>
            <div>
              <label
                htmlFor="svatba-paper"
                className="mb-2 block text-sm font-medium uppercase tracking-wide text-paper-heading"
              >
                Хартия
              </label>
              <select
                id="svatba-paper"
                value={paper}
                onChange={(event) =>
                  setPaper(event.target.value as PaperKey)
                }
                className={formSelectClass()}
              >
                {(Object.keys(WEDDING_PAPERS) as PaperKey[]).map((key) => (
                  <option key={key} value={key}>
                    {WEDDING_PAPERS[key].name}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm text-paper-muted">
                {WEDDING_PAPERS[paper].description}
              </p>
            </div>
            <div>
              <label
                htmlFor="svatba-format"
                className="mb-2 block text-sm font-medium uppercase tracking-wide text-paper-heading"
              >
                Формат на поканата
              </label>
              <select
                id="svatba-format"
                value={state.format}
                onChange={(event) =>
                  setState((prev) => ({
                    ...prev,
                    format: event.target.value as FormatKey,
                  }))
                }
                className={formSelectClass()}
              >
                {(Object.keys(WEDDING_FORMATS) as FormatKey[]).map((key) => (
                  <option key={key} value={key}>
                    {WEDDING_FORMATS[key].label} — {WEDDING_FORMATS[key].size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-7 overflow-hidden rounded-lg bg-paper-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-paper-border">
                  <th className="w-7 px-1.5 py-3 sm:w-10 sm:px-3" />
                  <th className="px-1 py-3 text-xs font-semibold uppercase tracking-wide text-paper-heading sm:px-2">
                    Артикул
                  </th>
                  <th className="w-[70px] px-1 py-3 text-xs font-semibold uppercase tracking-wide text-paper-heading sm:w-24 sm:px-2">
                    Брой
                  </th>
                  <th className="hidden w-28 px-2 py-3 text-right text-xs font-semibold uppercase tracking-wide text-paper-heading sm:table-cell">
                    Цена/бр.
                  </th>
                  <th className="w-[76px] px-1.5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-paper-heading sm:w-28 sm:px-3">
                    Общо
                  </th>
                </tr>
              </thead>
              <tbody>
                {WEDDING_ITEMS.map((item) => {
                  const available = isItemAvailable(item.key, state.format);
                  const on = available && !state.disabled[item.key];
                  const line = lines.find((entry) => entry.key === item.key);
                  const quantity =
                    state.quantities[item.key] ??
                    suggestedQuantity(item.key, state.guests);

                  return (
                    <tr
                      key={item.key}
                      className="border-b border-paper-border last:border-0"
                    >
                      <td className="px-1.5 py-3 align-middle sm:px-3">
                        <input
                          type="checkbox"
                          checked={on}
                          disabled={!available}
                          aria-label={item.name}
                          onChange={(event) =>
                            setState((prev) => ({
                              ...prev,
                              disabled: {
                                ...prev.disabled,
                                [item.key]: !event.target.checked,
                              },
                            }))
                          }
                          className="h-4 w-4 accent-[var(--acc)]"
                        />
                      </td>
                      <td className="px-1 py-3 sm:px-2">
                        <div
                          className={clsx(
                            "flex flex-wrap items-center gap-1.5",
                            !on && "opacity-50",
                          )}
                        >
                          <span className="text-paper-heading">
                            {item.name}
                          </span>
                          {line && (
                            <span className="text-xs text-paper-muted sm:hidden">
                              {formatPrice(line.unitPrice)}/бр.
                            </span>
                          )}
                          <span className="relative inline-block">
                            <button
                              type="button"
                              aria-label={`Какво е ${item.name}`}
                              onMouseEnter={() => setOpenTip(item.key)}
                              onMouseLeave={() => setOpenTip(null)}
                              onFocus={() => setOpenTip(item.key)}
                              onBlur={() => setOpenTip(null)}
                              onClick={() =>
                                setOpenTip(
                                  openTip === item.key ? null : item.key,
                                )
                              }
                              className={clsx(
                                "flex h-5 w-5 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                                openTip === item.key
                                  ? "border-[var(--acc-ink)] bg-[var(--acc-ink)] text-white"
                                  : "border-[var(--acc-ink)] bg-paper-white text-[var(--acc-ink)]",
                              )}
                            >
                              i
                            </button>
                            {openTip === item.key && (
                              <span
                                role="tooltip"
                                className="absolute left-0 top-7 z-20 block w-[min(320px,76vw)] rounded-md border border-[var(--acc)] bg-paper-white p-3.5 text-sm leading-relaxed text-paper-text shadow-[var(--paper-shadow-lg)]"
                              >
                                <b className="font-medium">{item.name}</b>
                                {" · "}
                                {item.key === "plik"
                                  ? (format.envelope ?? "няма плик за A4")
                                  : (item.size ??
                                    `${format.label} · ${format.size}`)}
                                <br />
                                {item.description}
                              </span>
                            )}
                          </span>
                        </div>
                        <div
                          className={clsx(
                            "hidden text-sm text-paper-muted sm:block",
                            !on && "opacity-50",
                          )}
                        >
                          {item.key === "plik"
                            ? (format.envelope ?? "няма плик за A4")
                            : (item.size ??
                              `${format.label} · ${format.size}`)}
                        </div>
                        {!available && (
                          <div className="mt-1 text-sm text-[var(--acc-ink)]">
                            За формат A4 не предлагаме плик.
                          </div>
                        )}
                      </td>
                      <td className="px-1 py-3 sm:px-2">
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={quantity}
                          disabled={!on}
                          aria-label={`Брой ${item.name}`}
                          onChange={(event) =>
                            setState((prev) => ({
                              ...prev,
                              quantities: {
                                ...prev.quantities,
                                [item.key]: Math.max(
                                  1,
                                  Math.min(1000, Number(event.target.value) || 1),
                                ),
                              },
                            }))
                          }
                          className={formControlClass(false, "w-[62px] px-1.5 py-1.5 text-sm sm:w-20 sm:px-2 sm:text-base")}
                        />
                        {line && line.billedQuantity > line.quantity && (
                          <div className="mt-1.5 text-xs leading-tight text-[var(--acc-ink)]">
                            тарифира се {line.billedQuantity} бр.
                          </div>
                        )}
                      </td>
                      <td className="hidden whitespace-nowrap px-2 py-3 text-right text-paper-text sm:table-cell">
                        {line ? formatPrice(line.unitPrice) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-1.5 py-3 text-right text-sm text-paper-text sm:px-3 sm:text-base">
                        {line ? formatPrice(line.total) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-sm text-paper-muted">
            Минимален тираж на отпечатан артикул — {MIN_RUN} бр. За Вашия брой
            покани важи цената за {tierLabel}
          </p>
          {lines.length === 0 && (
            <p className="mt-2 text-sm text-[var(--acc-ink)]">
              Изберете поне един артикул, за да видите цената.
            </p>
          )}

          <div
            className="mt-6 flex flex-wrap items-end justify-between gap-5 rounded-lg border border-[var(--acc)] p-7 transition-colors duration-700"
            style={{
              background:
                "linear-gradient(135deg, var(--paper-white), var(--wash))",
            }}
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--acc-ink)]">
                Общо за комплекта
              </span>
              <div className="font-serif text-4xl leading-none text-paper-heading sm:text-5xl">
                {lines.length === 0 ? "—" : formatPrice(total)}
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--acc-ink)]">
                На гост
              </span>
              <div className="text-xl text-paper-heading">
                {lines.length === 0 || !state.guests
                  ? "—"
                  : formatPrice(total / state.guests)}
              </div>
            </div>
          </div>

          <div className="mt-7 text-center">
            <a
              href="#zapitvane"
              className="inline-block rounded-full bg-paper-green px-8 py-3.5 font-medium text-white transition-colors hover:bg-paper-green-hover"
            >
              Изпратете запитване с тази сметка
            </a>
            <p className="mt-2.5 text-sm text-paper-muted">
              Сметката се прикача автоматично към запитването.
            </p>
          </div>

          <p className="mt-6 text-sm text-paper-muted">
            <b className="font-medium text-paper-heading">
              Гърбът на поканата е включен в цената.
            </b>{" "}
            Там обикновено слагаме програмата на деня, карта до мястото, данни
            за настаняване или инструкцията за засаждане — Вие решавате при
            макета.
          </p>
          <p className="mt-2 text-sm text-paper-muted">
            Цените са с ДДС и са окончателни за посочените количества. Плащане с
            наложен платеж или по банков път — както Ви е удобно. Доставка със
            Спиди до офис или до адрес; стойността ѝ се добавя при поръчката.
          </p>
        </div>
      </section>

      {/* ---------------------------- step 3: inquiry --------------------------- */}
      <WeddingInquiryForm
        summary={summary}
        designPreview={
          route === "ready"
            ? design.image
            : route === "idea"
              ? draft.imageUrl
              : null
        }
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function WeddingInquiryForm({
  summary,
  designPreview,
}: {
  summary: string;
  designPreview: string | null;
}) {
  const [form, setForm] = useState({
    name: "",
    weddingDate: "",
    email: "",
    phone: "",
    message: "",
    privacy_policy_accepted: false,
  });
  const [errors, setErrors] = useState<FieldErrors<WeddingFields>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const doneRef = useRef<HTMLDivElement | null>(null);
  const { showError } = useErrorPopup();

  // The confirmation is shorter than the form, so the page collapses under
  // the viewport and lands on the FAQ. Bring the couple back to it.
  useEffect(() => {
    if (!sent) return;
    doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [sent]);

  const update = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as WeddingFields];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validateWeddingInquiryForm(form);
    setErrors(found);
    if (hasFieldErrors(found)) {
      const first = Object.keys(found)[0];
      if (first) document.getElementById(`svatba-${first}`)?.focus();
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/wedding-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, summary }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Грешка при изпращане");
      }
      setSent(true);
    } catch (error) {
      showError(
        error instanceof Error
          ? error.message
          : "Грешка при изпращане на запитването.",
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <section id="zapitvane" className="py-16 sm:py-20">
        <div className="mx-auto max-w-2xl px-4">
          <div
            ref={doneRef}
            tabIndex={-1}
            className="rounded-xl bg-paper-white p-10 text-center shadow-[var(--paper-shadow-lg)]"
          >
            <div
              aria-hidden
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full"
              style={{ backgroundColor: "var(--wash)" }}
            >
              <svg
                viewBox="0 0 52 52"
                className="h-12 w-12 fill-none stroke-[var(--acc-ink)]"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="26" cy="26" r="24" opacity={0.25} />
                <path d="M15 27l8 8 15-16" />
              </svg>
            </div>
            <h2 className="mt-5 font-serif text-3xl text-paper-heading">
              Запитването е изпратено
            </h2>
            <p className="mt-3.5 text-lg text-paper-text">
              Благодарим Ви, {form.name.trim().split(/\s+/)[0]}! Запазихме
              комплекта, който сглобихте.
            </p>
            <ol className="mx-auto mt-7 grid max-w-md gap-3.5 text-left">
              {[
                <>
                  Преглеждаме комплекта Ви и Ви пишем{" "}
                  <b className="font-medium">до един работен ден</b> на{" "}
                  <b className="font-medium">{form.email.trim()}</b>.
                </>,
                <>Изпращаме оферта и макет с Вашите имена и текст.</>,
                <>
                  Печатаме чак след Вашето <b className="font-medium">„да“</b> —
                  нищо не плащате преди това.
                </>,
              ].map((text, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3.5 rounded-md p-3.5 transition-colors duration-700"
                  style={{ backgroundColor: "var(--wash)" }}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--acc-ink)] text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  <span className="text-paper-text">{text}</span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-paper-muted">
              Ако до два работни дни няма отговор, проверете папка „Спам“ или ни
              пишете на{" "}
              <a className="underline" href="mailto:paperok.info@gmail.com">
                paperok.info@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="zapitvane" className="py-16 sm:py-20">
      <div className="mx-auto max-w-2xl px-4">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--acc-ink)]">
            Стъпка 3
          </span>
          <h2 className="mt-3 font-serif text-3xl text-paper-heading sm:text-4xl">
            Изпратете запитване
          </h2>
          <p className="mt-4 text-paper-muted">
            Отговаряме до един работен ден. Запитването не Ви обвързва с нищо.
          </p>
          <p
            className="mx-auto mt-4 max-w-lg rounded-md border-l-[3px] border-[var(--acc)] p-3.5 text-left text-paper-text transition-colors duration-700"
            style={{ backgroundColor: "var(--wash)" }}
          >
            Искате първо да пипнете хартията? Напишете го в съобщението —{" "}
            <b className="font-medium">мострите са безплатни</b>, плащате само
            доставката.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-7 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="svatba-name" className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-paper-heading">
              Име
            </label>
            <input
              id="svatba-name"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              autoComplete="name"
              placeholder="Мария"
              className={formControlClass(Boolean(errors.name))}
            />
            <FieldError message={errors.name} />
          </div>
          <div>
            <label htmlFor="svatba-date" className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-paper-heading">
              Дата на сватбата
            </label>
            <input
              id="svatba-date"
              value={form.weddingDate}
              onChange={(event) => update("weddingDate", event.target.value)}
              placeholder="12 юни 2027"
              className={formControlClass()}
            />
          </div>
          <div>
            <label htmlFor="svatba-email" className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-paper-heading">
              Имейл
            </label>
            <input
              id="svatba-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="mariya@example.com"
              className={formControlClass(Boolean(errors.email))}
            />
            <FieldError message={errors.email} />
          </div>
          <div>
            <label htmlFor="svatba-phone" className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-paper-heading">
              Телефон
            </label>
            <input
              id="svatba-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="0888 123 456"
              className={formControlClass(Boolean(errors.phone))}
            />
            <FieldError message={errors.phone} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="svatba-message" className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-paper-heading">
              Имена, текст за поканата, въпроси
            </label>
            <textarea
              id="svatba-message"
              rows={4}
              value={form.message}
              onChange={(event) => update("message", event.target.value)}
              className={formControlClass()}
            />
          </div>

          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium uppercase tracking-wide text-paper-heading">
              Вашият комплект
            </span>
            <div className="flex flex-wrap items-start gap-4">
              {designPreview && (
                <Image
                  src={designPreview}
                  alt=""
                  width={660}
                  height={974}
                  sizes="96px"
                  unoptimized={designPreview.startsWith("http")}
                  className="h-auto w-24 shrink-0"
                />
              )}
              <pre
                className="min-w-[260px] flex-1 whitespace-pre-wrap rounded-md border border-paper-border p-4 font-sans text-sm text-paper-text transition-colors duration-700"
                style={{ backgroundColor: "var(--wash)" }}
              >
                {summary}
              </pre>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-paper-muted sm:col-span-2">
            <input
              id="svatba-privacy_policy_accepted"
              type="checkbox"
              checked={form.privacy_policy_accepted}
              onChange={(event) =>
                update("privacy_policy_accepted", event.target.checked)
              }
              className="mt-1 h-4 w-4 shrink-0 accent-[var(--acc)]"
            />
            <span>
              Съгласен/на съм с{" "}
              <a
                href="/blog/politika-za-poveritelnost"
                target="_blank"
                rel="noopener"
                className="underline"
              >
                Политиката за поверителност
              </a>
              . Използваме данните само за да отговорим на това запитване.
              <FieldError message={errors.privacy_policy_accepted} />
            </span>
          </label>

          <button
            type="submit"
            disabled={sending}
            className="rounded-full bg-paper-green px-8 py-3.5 font-medium text-white transition-colors hover:bg-paper-green-hover disabled:opacity-60 sm:col-span-2"
          >
            {sending ? "Изпращаме…" : "Изпрати запитване"}
          </button>
        </form>
      </div>
    </section>
  );
}
