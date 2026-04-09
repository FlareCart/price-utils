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
