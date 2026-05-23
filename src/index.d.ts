/**
 * @arraypress/price-utils — TypeScript definitions.
 */

export interface Price {
  /** Price amount in cents. */
  amount?: number;
  /** Price type. */
  type?: 'one_time' | 'recurring' | string;
  /** Recurring interval (snake_case). */
  recurring_interval?: 'month' | 'year' | 'week' | 'day' | string;
  /** Recurring interval (camelCase). */
  recurringInterval?: 'month' | 'year' | 'week' | 'day' | string;
  /** Recurring interval count (snake_case). */
  recurring_interval_count?: number;
  /** Recurring interval count (camelCase). */
  recurringIntervalCount?: number;
  /** Compare-at amount in cents (camelCase). */
  compareAtAmount?: number;
  /** Compare-at amount in cents (snake_case). */
  compare_at_amount?: number;
}

/** Check if a price is a recurring/subscription price. */
export function isRecurring(price: Price | null | undefined): boolean;

/** Get a human-readable interval label for a recurring price. */
export function getIntervalLabel(price: Price | null | undefined): string;

/** Check if a price has a compare-at (original/crossed-out) price. */
export function hasCompareAt(price: Price | null | undefined): boolean;

/** Calculate the discount percentage between compare-at and current price. */
export function getDiscountPercent(price: Price | null | undefined): number;

/** Calculate the savings amount in cents. */
export function getSavingsAmount(price: Price | null | undefined): number;

/** Get a price type label ('One-time', 'Subscription', or ''). */
export function getPriceTypeLabel(price: Price | null | undefined): string;

/** Check if a price is free ($0). */
export function isFree(price: Price | null | undefined): boolean;

// ── Product-level pricing summary ───────────

/**
 * Numeric pricing summary for a product. No formatted strings —
 * pair with `@arraypress/stripe-currencies` for formatting.
 */
export interface ProductPricingSummary {
  /** Price the consumer actually pays (post-sale + tier resolution). */
  displayPrice: number;
  /** Pre-sale price (original / strike-through). */
  originalPrice: number;
  /** True if displayPrice < originalPrice (and both > 0). */
  onSale: boolean;
  /** Difference between original and display, in the same unit. */
  savings: number;
  /** Percent off, 0–100. */
  savingsPct: number;
  /** Whether the product has a `recurring` block (subscription). */
  isRecurring: boolean;
  /** Whether `compareAtPrice` is meaningfully above displayPrice. */
  hasCompareAtPrice: boolean;
  /** compareAtPrice − displayPrice, when meaningful. */
  compareAtSavings: number;
  /** Percent of compareAtPrice saved, 0–100. */
  compareAtSavingsPct: number;
}

/**
 * Product-shaped input for `getProductPricing` and `normalizeBadges`.
 * Inclusive — accepts the basic fields plus optional variations
 * + compareAt anchor + recurring block.
 */
export interface ProductPricingInput {
  price?: number;
  salePrice?: number;
  compareAtPrice?: number;
  currency?: string;
  recurring?: object;
  variations?: Array<{
    price?: number;
    salePrice?: number;
    default?: boolean;
  }>;
  badges?: Array<string | NormalizedBadge>;
}

/** Pure-math pricing summary — no formatted strings. */
export function getProductPricing(
  product: ProductPricingInput | null | undefined
): ProductPricingSummary;

// ── Badges ──────────────────────────────────

export interface NormalizedBadge {
  label: string;
  tone?: string;
  icon?: string;
}

export interface NormalizeBadgesOptions {
  /** Lookup callback for slug strings against your theme's registry. */
  resolveBadge?: (slug: string) => NormalizedBadge | null;
  /** Auto-inject a `-X% SALE` badge when on sale. Default: true. */
  autoSale?: boolean;
  /** Pricing summary, required if `autoSale` is true. */
  pricing?: ProductPricingSummary;
}

/** Normalise a mixed-shape badge array into a consistent array. */
export function normalizeBadges(
  product: ProductPricingInput | null | undefined,
  options?: NormalizeBadgesOptions
): NormalizedBadge[];

// ── Sort comparators ────────────────────────

/** Sort by `order` field (ascending). Items missing the field sort last. */
export function byFeatured(a: unknown, b: unknown): number;
/** Sort by display price (ascending). */
export function byPrice(a: unknown, b: unknown): number;
/** Sort by display price (descending). */
export function byPriceDesc(a: unknown, b: unknown): number;
/** Sort by `title` or `name` (alphabetical, locale-aware). */
export function byName(a: unknown, b: unknown): number;
