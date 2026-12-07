/**
 * Christmas card bundles ("Състави си комплект").
 *
 * A bundle is a virtual product (like the AI design card): it has no row in
 * the products table. The customer picks which card designs go into the
 * bundle on /sastavi-komplekt; the picks travel on the cart line as
 * `bundle` meta and end up inside the order's `products` JSON.
 */

export const BUNDLE_PRODUCT_ID = "koleden-komplekt";

export type BundleId = "troika" | "six" | "ten";

export type BundleSize = "A6" | "A7";

export const BUNDLE_SIZE_LABELS: Record<BundleSize, string> = {
  A6: "голям 100 × 143 мм",
  A7: "малък 70 × 100 мм",
};

export type BundleConfig = {
  id: BundleId;
  title: string;
  /** Bundle price in EUR, VAT included. */
  price: number;
  /** What the same cards cost when bought one by one. */
  compareAtPrice: number;
  /** How many designs of each size the customer picks. */
  slots: Record<BundleSize, number>;
  shortDescription: string;
};

export const BUNDLE_CONFIGS: Record<BundleId, BundleConfig> = {
  troika: {
    id: "troika",
    title: "Коледна тройка",
    price: 6,
    compareAtPrice: 7,
    slots: { A6: 1, A7: 2 },
    shortDescription: "3 картички · 1 голяма + 2 малки",
  },
  six: {
    id: "six",
    title: "Коледен комплект 6",
    price: 11.9,
    compareAtPrice: 14,
    slots: { A6: 2, A7: 4 },
    shortDescription: "6 картички · 2 големи + 4 малки",
  },
  ten: {
    id: "ten",
    title: "Коледна кутия 10",
    price: 19.9,
    compareAtPrice: 24,
    slots: { A6: 4, A7: 6 },
    shortDescription: "10 картички · 4 големи + 6 малки",
  },
};

export function isBundleProductId(productId: string): boolean {
  return productId === BUNDLE_PRODUCT_ID;
}

export function getBundleConfig(bundleId: string): BundleConfig | null {
  return BUNDLE_CONFIGS[bundleId as BundleId] || null;
}

export function bundleVariantId(bundleId: BundleId): string {
  return `bundle-koleda-${bundleId}`;
}

export function bundleSlotTotal(config: BundleConfig): number {
  return config.slots.A6 + config.slots.A7;
}
