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
