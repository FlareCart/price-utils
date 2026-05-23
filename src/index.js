/**
 * @arraypress/price-utils
 *
 * Price display utilities for e-commerce — recurring interval labels,
 * discount percentage calculation, compare-at price detection.
 * Works with any price object shape (camelCase or snake_case fields).
 *
 * Zero dependencies. Works in Node.js, Cloudflare Workers, Deno, Bun, and browsers.
 *
 * @module @arraypress/price-utils
 */

/**
 * Check if a price is a recurring/subscription price.
 *
 * @param {Object} price - Price object.
 * @param {string} [price.type] - Price type ('one_time' or 'recurring').
 * @param {string} [price.recurring_interval] - Interval if recurring.
 * @param {string} [price.recurringInterval] - CamelCase variant.
 * @returns {boolean}
 *
 * @example
 * isRecurring({ type: 'recurring', recurringInterval: 'month' }); // true
 * isRecurring({ type: 'one_time' }); // false
 */
export function isRecurring(price) {
  if (!price) return false;
  return price.type === 'recurring' || !!(price.recurring_interval || price.recurringInterval);
}

/**
 * Get a human-readable interval label for a recurring price.
 *
 * @param {Object} price
 * @param {string} [price.recurring_interval] - 'month', 'year', 'week', 'day'.
 * @param {string} [price.recurringInterval] - CamelCase variant.
 * @param {number} [price.recurring_interval_count] - Count (e.g., 3 for "every 3 months").
 * @param {number} [price.recurringIntervalCount] - CamelCase variant.
 * @returns {string}
 *
 * @example
 * getIntervalLabel({ recurringInterval: 'month' }); // 'Monthly'
 * getIntervalLabel({ recurringInterval: 'month', recurringIntervalCount: 3 }); // 'Every 3 months'
 */
export function getIntervalLabel(price) {
  if (!price) return '';
  const interval = price.recurring_interval || price.recurringInterval || '';
  const count = price.recurring_interval_count || price.recurringIntervalCount || 1;

  if (count === 1) {
    switch (interval) {
      case 'month': return 'Monthly';
      case 'year':  return 'Yearly';
      case 'week':  return 'Weekly';
      case 'day':   return 'Daily';
      default:      return interval ? `Per ${interval}` : '';
    }
  }

  const plural = { month: 'months', year: 'years', week: 'weeks', day: 'days' };
  return `Every ${count} ${plural[interval] || interval + 's'}`;
}

/**
 * Check if a price has a compare-at (original/crossed-out) price.
 *
 * @param {Object} price
 * @param {number} [price.compareAtAmount] - Compare-at amount in cents.
 * @param {number} [price.compare_at_amount] - Snake_case variant.
 * @param {number} [price.amount] - Current price in cents.
 * @returns {boolean}
 */
export function hasCompareAt(price) {
  if (!price) return false;
  const compare = price.compareAtAmount || price.compare_at_amount || 0;
  const amount = price.amount || 0;
  return compare > 0 && compare > amount;
}

/**
 * Calculate the discount percentage between compare-at and current price.
 *
 * @param {Object} price
 * @returns {number} Discount percentage (0-100), rounded to nearest integer.
 *
 * @example
 * getDiscountPercent({ amount: 1500, compareAtAmount: 2000 }); // 25
 */
export function getDiscountPercent(price) {
  if (!hasCompareAt(price)) return 0;
  const compare = price.compareAtAmount || price.compare_at_amount || 0;
  const amount = price.amount || 0;
  return Math.round(((compare - amount) / compare) * 100);
}

/**
 * Calculate the savings amount in cents.
 *
 * @param {Object} price
 * @returns {number} Savings in cents.
 *
 * @example
 * getSavingsAmount({ amount: 1500, compareAtAmount: 2000 }); // 500
 */
export function getSavingsAmount(price) {
  if (!hasCompareAt(price)) return 0;
  const compare = price.compareAtAmount || price.compare_at_amount || 0;
  return compare - (price.amount || 0);
}

/**
 * Get a price type label.
 *
 * @param {Object} price
 * @returns {string} 'One-time', 'Subscription', or ''.
 *
 * @example
 * getPriceTypeLabel({ type: 'recurring', recurringInterval: 'month' }); // 'Subscription'
 * getPriceTypeLabel({ type: 'one_time', amount: 1999 }); // 'One-time'
 */
export function getPriceTypeLabel(price) {
  if (!price) return '';
  if (isRecurring(price)) return 'Subscription';
  return 'One-time';
}

/**
 * Check if a price is free ($0).
 *
 * @param {Object} price
 * @returns {boolean}
 *
 * @example
 * isFree({ amount: 0 }); // true
 * isFree({ amount: 1999 }); // false
 */
export function isFree(price) {
  if (!price) return false;
  return (price.amount || 0) === 0;
}

// ── Product-level pricing summary ─────────────

/**
 * Pure-math pricing summary for a product (or any object with
 * `price`, `salePrice`, `compareAtPrice`, optional `recurring`,
 * optional `variations`). Returns *numeric* fields only —
 * formatting belongs in your currency library (e.g.
 * `@arraypress/stripe-currencies`).
 *
 * What it resolves:
 *
 * 1. **Display tier** — for products with `variations`, picks the
 *    tier marked `default: true`, falling back to the first
 *    variation. Single-tier products use the top-level
 *    `price` / `salePrice`. This is what stops listing cards
 *    from showing a "sale" badge on a multi-tier product where
 *    only the cheapest entry tier happens to look discounted.
 *
 * 2. **On-sale detection** — `salePrice` only counts when it's
 *    a positive number AND strictly less than `price`. A
 *    "sale" that makes things more expensive isn't one.
 *
 * 3. **Savings + percent** — clamped to `[0, 100]`.
 *
 * 4. **CompareAt anchor** — "Worth $X separately." Counts only
 *    when `compareAtPrice` is meaningfully higher than the
 *    actual display price (post-sale). So sale discounts and
 *    bundle-anchor savings compound correctly.
 *
 * 5. **Recurring flag** — true if the product has any
 *    `recurring` block (subscription pricing).
 *
 * Defensive against bad authoring — negative numbers get
 * clamped to 0, missing fields default sensibly.
 *
 * @param {Object} product - Product-shaped object.
 * @param {number} [product.price] - Top-level price (any unit — major or cents — the library doesn't care; outputs preserve the unit).
 * @param {number} [product.salePrice] - Optional sale price.
 * @param {number} [product.compareAtPrice] - Optional standalone-value anchor.
 * @param {Object} [product.recurring] - Optional recurring block. Presence triggers `isRecurring: true`.
 * @param {Array} [product.variations] - Optional price tier array.
 * @returns {ProductPricingSummary}
 *
 * @example
 * getProductPricing({ price: 49, salePrice: 29 })
 * // { displayPrice: 29, originalPrice: 49, onSale: true,
 * //   savings: 20, savingsPct: 41, isRecurring: false,
 * //   hasCompareAtPrice: false, compareAtSavings: 0,
 * //   compareAtSavingsPct: 0 }
 *
 * getProductPricing({
 *   price: 199,
 *   compareAtPrice: 450,
 *   variations: [
 *     { price: 199, salePrice: 99, default: true },
 *     { price: 299 },
 *   ],
 * })
 * // { displayPrice: 99, originalPrice: 199, onSale: true,
 * //   savings: 100, savingsPct: 50, isRecurring: false,
 * //   hasCompareAtPrice: true, compareAtSavings: 351,
 * //   compareAtSavingsPct: 78 }
 */
export function getProductPricing(product) {
  if (!product) {
    return {
      displayPrice: 0,
      originalPrice: 0,
      onSale: false,
      savings: 0,
      savingsPct: 0,
      isRecurring: false,
      hasCompareAtPrice: false,
      compareAtSavings: 0,
      compareAtSavingsPct: 0,
    };
  }

  /* Pick the display tier. Products with `variations` use the
   * default-flagged tier (or first as fallback); single-tier
   * products fall through to the top-level fields. */
  const variations = Array.isArray(product.variations) ? product.variations : [];
  const tier =
    variations.length > 0 ? variations.find((v) => v && v.default) ?? variations[0] : null;

  const original = tier
    ? Math.max(0, Number(tier.price ?? 0))
    : Math.max(0, Number(product.price ?? 0));

  const rawSale = tier
    ? typeof tier.salePrice === 'number'
      ? Math.max(0, tier.salePrice)
      : undefined
    : typeof product.salePrice === 'number'
      ? Math.max(0, product.salePrice)
      : undefined;

  const onSale = typeof rawSale === 'number' && original > 0 && rawSale < original;
  const display = onSale ? rawSale : original;
  const savings = onSale ? original - rawSale : 0;
  const savingsPct = onSale
    ? Math.min(100, Math.max(0, Math.round((savings / original) * 100)))
    : 0;

  const isRecurringFlag = !!product.recurring;

  /* CompareAt anchor — only meaningful when above the actual
   * display price (post-sale). */
  const rawCompare =
    typeof product.compareAtPrice === 'number' ? Math.max(0, product.compareAtPrice) : undefined;
  const hasCompareAtPrice = typeof rawCompare === 'number' && rawCompare > display;
  const compareAtSavings = hasCompareAtPrice ? rawCompare - display : 0;
  const compareAtSavingsPct =
    hasCompareAtPrice && rawCompare > 0
      ? Math.min(100, Math.max(0, Math.round((compareAtSavings / rawCompare) * 100)))
      : 0;

  return {
    displayPrice: display,
    originalPrice: original,
    onSale,
    savings,
    savingsPct,
    isRecurring: isRecurringFlag,
    hasCompareAtPrice,
    compareAtSavings,
    compareAtSavingsPct,
  };
}

// ── Badge normalisation ───────────────────────

/**
 * Normalise a product's `badges` field into a consistent shape.
 *
 * The input array can carry three forms:
 *   - bare slug strings (`'bestseller'`)
 *   - full inline objects (`{ label, tone, icon? }`)
 *   - registry-resolved objects (treated like inline objects)
 *
 * Pass a `resolveBadge(slug)` callback to map slug strings against
 * your theme's registry. The callback returns `{ label, tone, icon }`
 * or `null` if the slug isn't known. Without a callback, slug
 * strings get a default `{ label: slug, tone: 'accent' }` shape.
 *
 * When `autoSale` is true (the default), an `-X% SALE` badge is
 * prepended if `pricing.onSale` is true AND no badge already
 * carries "sale" or a percent sign in its label. Pass
 * `pricing: getProductPricing(product)` from this same library.
 *
 * @param {Object} product
 * @param {Array} [product.badges] - Mixed array of strings + objects.
 * @param {Object} [options]
 * @param {(slug: string) => { label: string; tone?: string; icon?: string } | null} [options.resolveBadge]
 *   Lookup callback for slug strings. Receives the slug, returns the badge or null.
 * @param {boolean} [options.autoSale=true] - Auto-inject the `-X% SALE` badge.
 * @param {ProductPricingSummary} [options.pricing] - Pricing summary used to decide whether to auto-inject. Required if `autoSale` is true.
 * @returns {NormalizedBadge[]}
 *
 * @example
 * normalizeBadges(product, {
 *   resolveBadge: (slug) => MY_REGISTRY[slug] ?? null,
 *   pricing: getProductPricing(product),
 * });
 */
export function normalizeBadges(product, options = {}) {
  if (!product) return [];
  const { resolveBadge, autoSale = true, pricing } = options;
  const raw = Array.isArray(product.badges) ? product.badges : [];

  const badges = raw.map((b) => {
    if (typeof b === 'string') {
      if (resolveBadge) {
        const named = resolveBadge(b);
        if (named) return { ...named };
      }
      return { label: b, tone: 'accent' };
    }
    if (!b || typeof b !== 'object') return null;
    /* Inline object — honour explicit `icon` if set, otherwise
     * try to inherit one from the registry by slugifying the
     * label. Explicit icon ALWAYS wins. */
    if (b.icon) {
      return { label: b.label, tone: b.tone, icon: b.icon };
    }
    if (resolveBadge && b.label) {
      const slug = b.label
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const named = resolveBadge(slug);
      return { label: b.label, tone: b.tone, icon: named?.icon };
    }
    return { label: b.label, tone: b.tone };
  }).filter(Boolean);

  if (!autoSale || !pricing || !pricing.onSale) return badges;

  const alreadyHasSaleBadge = badges.some(
    (b) => b.label.toLowerCase().includes('sale') || b.label.includes('%')
  );
  if (alreadyHasSaleBadge) return badges;

  badges.unshift({ label: `-${pricing.savingsPct}% SALE`, tone: 'danger' });
  return badges;
}

// ── Product sort comparators ──────────────────

/**
 * Helpers — return a numeric / string field from a product or
 * an Astro `CollectionEntry`-shaped wrapper. Both `item.field`
 * and `item.data.field` are accepted so comparators work with
 * raw products and content-collection entries alike.
 */
function _readNum(item, field) {
  if (!item) return 0;
  if (item.data && typeof item.data[field] === 'number') return item.data[field];
  if (typeof item[field] === 'number') return item[field];
  return 0;
}
function _readStr(item, field) {
  if (!item) return '';
  if (item.data && typeof item.data[field] === 'string') return item.data[field];
  if (typeof item[field] === 'string') return item[field];
  return '';
}

/**
 * Sort comparator — by editor-curated `order` field (ascending).
 * Use for "featured" / "editor's pick" listings where the buyer
 * controls ordering via a numeric weight. Items without `order`
 * sink to the bottom.
 *
 * @example products.sort(byFeatured)
 */
export function byFeatured(a, b) {
  const ao = _readNum(a, 'order');
  const bo = _readNum(b, 'order');
  return ao - bo;
}

/**
 * Sort comparator — by display price (ascending, cheapest first).
 * Uses the same display-tier resolution as `getProductPricing`,
 * so multi-tier products sort by their default tier's price.
 *
 * @example products.sort(byPrice)
 */
export function byPrice(a, b) {
  return getProductPricing(a?.data ?? a).displayPrice -
    getProductPricing(b?.data ?? b).displayPrice;
}

/**
 * Sort comparator — by display price (descending, priciest first).
 *
 * @example products.sort(byPriceDesc)
 */
export function byPriceDesc(a, b) {
  return getProductPricing(b?.data ?? b).displayPrice -
    getProductPricing(a?.data ?? a).displayPrice;
}

/**
 * Sort comparator — by `title` / `name` (alphabetical, locale-aware).
 * Falls back to `name` when `title` isn't set so it works with
 * product-like and entry-like shapes.
 *
 * @example products.sort(byName)
 */
export function byName(a, b) {
  const an = _readStr(a, 'title') || _readStr(a, 'name');
  const bn = _readStr(b, 'title') || _readStr(b, 'name');
  return an.localeCompare(bn);
}
