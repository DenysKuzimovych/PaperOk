import { createServiceClient } from "./service";
import type { ProductSizeVariant } from "lib/types";
import {
  getAiFormat,
  isAiDesignProductId,
  resolveAiUnitPrice,
  type AiFormatId,
} from "lib/ai-design/constants";
import {
  getEffectiveQuantityPricing,
  getMinOrderQuantity,
  normalizeProductSizeVariant,
  resolveUnitPrice,
} from "lib/quantity-pricing";
import {
  bundleSlotTotal,
  getBundleConfig,
  isBundleProductId,
} from "lib/bundles/constants";

export type CartPriceCheckItem = {
  productId: string;
  variantId: string;
  quantity: number;
  price: number;
  title: string;
  aiDesign?: {
    formatId: string;
    withFrame?: boolean;
  };
  bundle?: {
    bundleId: string;
    selections?: Array<{
      productId: string;
      size: string;
      quantity: number;
    }>;
  };
};

type ProductRow = {
  id: string;
  title: string;
  price: number;
  available: boolean;
  variants: unknown;
  min_quantity_enabled?: boolean;
  min_quantity?: number;
  price_tiers_enabled?: boolean;
  price_tiers?: unknown;
};

async function fetchProductForPriceCheck(
  productId: string,
): Promise<ProductRow | null> {
  const supabase = createServiceClient();

  const full = await supabase
    .from("products")
    .select(
      "id, title, price, available, variants, min_quantity_enabled, min_quantity, price_tiers_enabled, price_tiers",
    )
    .eq("id", productId)
    .single();

  if (!full.error && full.data) {
    return full.data as ProductRow;
  }

  const legacy = await supabase
    .from("products")
    .select("id, title, price, available, variants")
    .eq("id", productId)
    .single();

  if (legacy.error || !legacy.data) return null;

  return {
    ...(legacy.data as ProductRow),
    min_quantity_enabled: false,
    min_quantity: 1,
    price_tiers_enabled: false,
    price_tiers: [],
  };
}

function validateAiCartItem(
  item: CartPriceCheckItem,
): { ok: true; lineTotal: number } | { ok: false; error: string } {
  const formatId = (item.aiDesign?.formatId ||
    item.variantId.replace(/^ai-design-/, "").replace(/-framed$/, "")) as AiFormatId;
  const format = getAiFormat(formatId);
  if (!format) {
    return { ok: false, error: `Невалиден AI формат: ${item.title}` };
  }
  const withFrame =
    Boolean(item.aiDesign?.withFrame) || /-framed$/.test(item.variantId);
  if (withFrame && format.framedPrice == null) {
    return { ok: false, error: `Рамката не е налична за ${format.label}` };
  }
  const expected = resolveAiUnitPrice(formatId, withFrame);
  if (Math.abs(expected - item.price) > 0.01) {
    return {
      ok: false,
      error: `Цената на ${item.title} е променена. Моля, обновете количката.`,
    };
  }
  if (item.quantity < 1) {
    return { ok: false, error: `Невалидно количество за ${item.title}` };
  }
  return { ok: true, lineTotal: expected * item.quantity };
}

async function validateBundleCartItem(
  item: CartPriceCheckItem,
): Promise<{ ok: true; lineTotal: number } | { ok: false; error: string }> {
  const config = getBundleConfig(item.bundle?.bundleId || "");
  if (!config) {
    return { ok: false, error: `Невалиден комплект: ${item.title}` };
  }
  if (Math.abs(config.price - item.price) > 0.01) {
    return {
      ok: false,
      error: `Цената на ${config.title} е променена. Моля, обновете количката.`,
    };
  }
  if (item.quantity < 1) {
    return { ok: false, error: `Невалидно количество за ${config.title}` };
  }

  const selections = item.bundle?.selections || [];
  const counts: Record<string, number> = { A6: 0, A7: 0 };
  for (const sel of selections) {
    const qty = Number(sel.quantity) || 0;
    if (qty < 1 || (sel.size !== "A6" && sel.size !== "A7")) {
      return { ok: false, error: `Невалиден избор в ${config.title}` };
    }
    counts[sel.size] = (counts[sel.size] || 0) + qty;
  }
  if (counts.A6 !== config.slots.A6 || counts.A7 !== config.slots.A7) {
    return {
      ok: false,
      error: `${config.title}: изберете ${config.slots.A6} големи и ${config.slots.A7} малки картички (общо ${bundleSlotTotal(config)})`,
    };
  }

  // The picked designs must be real, available catalog products.
  const ids = Array.from(new Set(selections.map((s) => s.productId)));
  if (ids.length > 0) {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("products")
      .select("id, available")
      .in("id", ids);
    if (error) {
      return { ok: false, error: "Грешка при проверка на комплекта" };
    }
    const found = new Map((data || []).map((r) => [String(r.id), r]));
    for (const id of ids) {
      const row = found.get(id);
      if (!row || !row.available) {
        return {
          ok: false,
          error: `${config.title}: една от избраните картички вече не е налична`,
        };
      }
    }
  }

  return { ok: true, lineTotal: config.price * item.quantity };
}

export async function validateCartPrices(
  items: CartPriceCheckItem[],
): Promise<{ valid: boolean; error?: string; total?: number }> {
  let total = 0;

  for (const item of items) {
    if (isBundleProductId(item.productId)) {
      const bundle = await validateBundleCartItem(item);
      if (!bundle.ok) return { valid: false, error: bundle.error };
      total += bundle.lineTotal;
      continue;
    }

    if (isAiDesignProductId(item.productId)) {
      const ai = validateAiCartItem(item);
      if (!ai.ok) return { valid: false, error: ai.error };
      total += ai.lineTotal;
      continue;
    }

    const product = await fetchProductForPriceCheck(item.productId);

    if (!product) {
      return { valid: false, error: `Продуктът не е намерен: ${item.title}` };
    }

    if (!product.available) {
      return { valid: false, error: `${product.title} вече не е наличен` };
    }

    const variants: ProductSizeVariant[] = Array.isArray(product.variants)
      ? product.variants.map((v) =>
          normalizeProductSizeVariant(v as ProductSizeVariant),
        )
      : [];
    const enabledVariants = variants.filter((v) => v.enabled);

    let selectedVariant: ProductSizeVariant | null = null;
    let basePrice = Number(product.price);

    if (enabledVariants.length > 0) {
      selectedVariant =
        enabledVariants.find((v) => v.id === item.variantId) || null;
      if (!selectedVariant) {
        return {
          valid: false,
          error: `Невалиден размер за ${product.title}`,
        };
      }
      basePrice = Number(selectedVariant.price);
    }

    const pricing = getEffectiveQuantityPricing(
      {
        minQuantityEnabled: Boolean(product.min_quantity_enabled),
        minQuantity: Number(product.min_quantity) || 1,
        priceTiersEnabled: Boolean(product.price_tiers_enabled),
        priceTiers: Array.isArray(product.price_tiers)
          ? product.price_tiers
          : [],
        variants,
      },
      selectedVariant,
    );

    const minQty = getMinOrderQuantity(pricing);
    if (item.quantity < minQty) {
      return {
        valid: false,
        error: `Минималното количество за ${product.title} е ${minQty} бр.`,
      };
    }

    const resolved = resolveUnitPrice(basePrice, pricing, item.quantity);
    if (resolved.onInquiry || resolved.unitPrice == null) {
      return {
        valid: false,
        error: `${product.title}: за това количество цената е по запитване`,
      };
    }

    if (Math.abs(resolved.unitPrice - item.price) > 0.01) {
      return {
        valid: false,
        error: `Цената на ${product.title} е променена. Моля, обновете количката.`,
      };
    }

    total += resolved.unitPrice * item.quantity;
  }

  return { valid: true, total };
}
