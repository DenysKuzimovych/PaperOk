"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useCart } from "components/cart/cart-context";
import {
  BUNDLE_CONFIGS,
  BUNDLE_PRODUCT_ID,
  type BundleId,
  type BundleSize,
} from "lib/bundles/constants";
import type { BundleCartMeta } from "lib/types";

export type BundleDesign = {
  id: string;
  title: string;
  imageUrl: string;
  hasA6: boolean;
  hasA7: boolean;
};

type Picks = Record<BundleSize, Record<string, number>>;

const EMPTY_PICKS: Picks = { A6: {}, A7: {} };

const SIZE_HEADINGS: Record<BundleSize, { title: string; hint: string }> = {
  A6: { title: "Големи картички", hint: "100 × 143 мм" },
  A7: { title: "Малки картички", hint: "70 × 100 мм" },
};

function countPicks(picks: Record<string, number>): number {
  return Object.values(picks).reduce((a, b) => a + b, 0);
}

export function BundleConfigurator({ designs }: { designs: BundleDesign[] }) {
  const { addBundleItem } = useCart();
  const [bundleId, setBundleId] = useState<BundleId>("six");
  const [picks, setPicks] = useState<Picks>(EMPTY_PICKS);
  const [added, setAdded] = useState(false);

  const config = BUNDLE_CONFIGS[bundleId];

  const counts = useMemo(
    () => ({ A6: countPicks(picks.A6), A7: countPicks(picks.A7) }),
    [picks],
  );

  const complete =
    counts.A6 === config.slots.A6 && counts.A7 === config.slots.A7;

  const savings = config.compareAtPrice - config.price;

  function switchBundle(next: BundleId) {
    setBundleId(next);
    setAdded(false);
    // Trim picks that no longer fit the new slot counts.
    setPicks((prev) => {
      const trim = (
        sizePicks: Record<string, number>,
        limit: number,
      ): Record<string, number> => {
        const out: Record<string, number> = {};
        let used = 0;
        for (const [id, qty] of Object.entries(sizePicks)) {
          const take = Math.min(qty, Math.max(0, limit - used));
          if (take > 0) {
            out[id] = take;
            used += take;
          }
        }
        return out;
      };
      const nextConfig = BUNDLE_CONFIGS[next];
      return {
        A6: trim(prev.A6, nextConfig.slots.A6),
        A7: trim(prev.A7, nextConfig.slots.A7),
      };
    });
  }

  function changePick(size: BundleSize, designId: string, delta: 1 | -1) {
    setAdded(false);
    setPicks((prev) => {
      const current = prev[size][designId] || 0;
      const total = countPicks(prev[size]);
      if (delta > 0 && total >= config.slots[size]) return prev;
      const nextQty = Math.max(0, current + delta);
      const nextSize = { ...prev[size] };
      if (nextQty === 0) delete nextSize[designId];
      else nextSize[designId] = nextQty;
      return { ...prev, [size]: nextSize };
    });
  }

  function handleAdd() {
    if (!complete) return;
    const byId = new Map(designs.map((d) => [d.id, d]));
    const selections: BundleCartMeta["selections"] = [];
    (["A6", "A7"] as BundleSize[]).forEach((size) => {
      for (const [id, qty] of Object.entries(picks[size])) {
        const d = byId.get(id);
        if (d && qty > 0) {
          selections.push({ productId: id, title: d.title, size, quantity: qty });
        }
      }
    });
    const firstImage =
      byId.get(selections[0]?.productId || "")?.imageUrl ||
      designs[0]?.imageUrl ||
      "";
    addBundleItem({
      bundleId,
      imageUrl: firstImage,
      meta: { kind: "bundle", bundleId, selections },
    });
    setAdded(true);
    setPicks(EMPTY_PICKS);
  }

  return (
    <div>
      {/* Bundle picker */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(Object.keys(BUNDLE_CONFIGS) as BundleId[]).map((id) => {
          const c = BUNDLE_CONFIGS[id];
          const active = id === bundleId;
          return (
            <button
              key={id}
              type="button"
              onClick={() => switchBundle(id)}
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? "border-paper-green bg-paper-accent-bg ring-2 ring-paper-green"
                  : "border-paper-border hover:border-paper-green"
              }`}
            >
              <div className="font-semibold text-paper-heading">
                {c.title}
              </div>
              <div className="text-sm text-paper-muted">
                {c.shortDescription}
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-lg font-bold text-paper-green">
                  {c.price.toFixed(2).replace(".", ",")} €
                </span>
                <span className="text-sm text-paper-muted line-through">
                  {c.compareAtPrice.toFixed(2).replace(".", ",")} €
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Design pickers per size */}
      {(["A6", "A7"] as BundleSize[]).map((size) => {
        const slot = config.slots[size];
        if (slot === 0) return null;
        const options = designs.filter((d) =>
          size === "A6" ? d.hasA6 : d.hasA7,
        );
        return (
          <section key={size} className="mt-10">
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <h2 className="text-xl font-semibold text-paper-heading">
                {SIZE_HEADINGS[size].title}{" "}
                <span className="text-sm font-normal text-paper-muted">
                  ({SIZE_HEADINGS[size].hint})
                </span>
              </h2>
              <span
                className={`text-sm font-medium ${
                  counts[size] === slot
                    ? "text-paper-green"
                    : "text-paper-muted"
                }`}
              >
                Избрани: {counts[size]} от {slot}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {options.map((d) => {
                const qty = picks[size][d.id] || 0;
                const full = counts[size] >= slot;
                return (
                  <div
                    key={d.id}
                    className={`rounded-xl border overflow-hidden transition ${
                      qty > 0
                        ? "border-paper-green ring-2 ring-paper-green"
                        : "border-paper-border"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => changePick(size, d.id, qty > 0 && full ? -1 : 1)}
                      className="relative block w-full aspect-[3/4] bg-paper-surface-muted"
                      aria-label={d.title}
                    >
                      <Image
                        src={d.imageUrl}
                        alt={d.title}
                        fill
                        sizes="(max-width: 640px) 50vw, 20vw"
                        className="object-cover"
                      />
                      {qty > 0 && (
                        <span className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-paper-green text-white text-sm font-bold">
                          {qty}
                        </span>
                      )}
                    </button>
                    <div className="p-2">
                      <p className="text-xs text-paper-text line-clamp-2 min-h-[2rem]">
                        {d.title}
                      </p>
                      <div className="mt-1 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => changePick(size, d.id, -1)}
                          disabled={qty === 0}
                          className="h-7 w-7 rounded-md border border-paper-border-strong text-paper-text disabled:opacity-30"
                          aria-label={`Премахни ${d.title}`}
                        >
                          −
                        </button>
                        <span className="text-sm text-paper-text">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => changePick(size, d.id, 1)}
                          disabled={full}
                          className="h-7 w-7 rounded-md border border-paper-border-strong text-paper-text disabled:opacity-30"
                          aria-label={`Добави ${d.title}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Sticky add-to-cart bar */}
      <div className="sticky bottom-3 mt-10 rounded-2xl border border-paper-border bg-paper-white/95 backdrop-blur p-4 shadow-lg flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-paper-heading">
            {config.title} — {config.price.toFixed(2).replace(".", ",")} €
          </div>
          <div className="text-sm text-paper-muted">
            {complete
              ? `Спестяваш ${savings.toFixed(2).replace(".", ",")} € спрямо единичните цени`
              : `Избери още ${Math.max(0, config.slots.A6 - counts.A6)} големи и ${Math.max(0, config.slots.A7 - counts.A7)} малки картички`}
          </div>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!complete}
          className="rounded-full bg-paper-green px-6 py-3 text-white font-semibold hover:bg-paper-green-hover disabled:opacity-40 disabled:cursor-not-allowed"
          data-product-id={BUNDLE_PRODUCT_ID}
        >
          {added ? "Добавено в количката ✓" : "Добави в количката"}
        </button>
      </div>
    </div>
  );
}
