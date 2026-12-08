import {
  DiscountClass,
  ProductDiscountSelectionStrategy,
} from "../generated/api";

/**
 * @typedef {import("../generated/api").CartInput} RunInput
 * @typedef {import("../generated/api").CartLinesDiscountsGenerateRunResult} CartLinesDiscountsGenerateRunResult
 */

/**
 * @param {RunInput} input
 * @returns {CartLinesDiscountsGenerateRunResult}
 */
export function cartLinesDiscountsGenerateRun(input) {
  if (!input.cart?.lines?.length) {
    return { operations: [] };
  }

  const hasProductDiscountClass = input.discount?.discountClasses?.includes(
    DiscountClass.Product
  );
  if (!hasProductDiscountClass) {
    return { operations: [] };
  }

  let bundles = [];
  try {
    const raw = input.discount?.metafield?.value;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) bundles = parsed;
    }
  } catch (_err) {
    return { operations: [] };
  }

  if (!bundles.length) {
    return { operations: [] };
  }

  const productToLineIds = new Map();
  for (const line of input.cart.lines) {
    if (line.merchandise?.__typename !== "ProductVariant") continue;
    const productId = line.merchandise?.product?.id;
    if (!productId) continue;
    if (!productToLineIds.has(productId)) {
      productToLineIds.set(productId, []);
    }
    productToLineIds.get(productId).push(line.id);
  }

  const candidates = [];

  for (const bundle of bundles) {
    const reqIds = Array.isArray(bundle.productIds) ? bundle.productIds : [];
    if (reqIds.length < 2) continue;
    if (!bundle.discountValue || bundle.discountValue <= 0) continue;
    if (bundle.discountType === "none") continue;

    const allPresent = reqIds.every((pid) => productToLineIds.has(pid));
    if (!allPresent) continue;

    const targetLineIds = [];
    for (const pid of reqIds) {
      for (const lineId of productToLineIds.get(pid) || []) {
        targetLineIds.push(lineId);
      }
    }
    if (!targetLineIds.length) continue;

    const targets = targetLineIds.map((id) => ({ cartLine: { id } }));

    if (bundle.discountType === "percentage") {
      const pct = Math.min(95, Math.max(0, Number(bundle.discountValue) || 0));
      if (pct <= 0) continue;
      candidates.push({
        message: `${bundle.title || "Bundle"} (${pct}% off)`,
        targets,
        value: {
          percentage: {
            value: pct,
          },
        },
      });
    } else if (bundle.discountType === "fixed") {
      const amount = Math.max(0, Number(bundle.discountValue) || 0);
      if (amount <= 0) continue;
      candidates.push({
        message: `${bundle.title || "Bundle"} (Bundle Discount)`,
        targets,
        value: {
          fixedAmount: {
            amount,
            appliesToEachItem: false,
          },
        },
      });
    }
  }

  if (!candidates.length) {
    return { operations: [] };
  }

  return {
    operations: [
      {
        productDiscountsAdd: {
          candidates,
          selectionStrategy: ProductDiscountSelectionStrategy.Maximum,
        },
      },
    ],
  };
}
