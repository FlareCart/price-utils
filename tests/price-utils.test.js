import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isRecurring,
  getIntervalLabel,
  hasCompareAt,
  getDiscountPercent,
  getSavingsAmount,
  getPriceTypeLabel,
  isFree,
} from '../src/index.js';

// ── isRecurring ─────────────────────────────

describe('isRecurring', () => {
  it('returns true for recurring type', () => {
    assert.equal(isRecurring({ type: 'recurring', recurringInterval: 'month' }), true);
  });

  it('returns true with snake_case interval', () => {
    assert.equal(isRecurring({ recurring_interval: 'year' }), true);
  });

  it('returns true with camelCase interval', () => {
    assert.equal(isRecurring({ recurringInterval: 'week' }), true);
  });

  it('returns false for one_time', () => {
    assert.equal(isRecurring({ type: 'one_time', amount: 1999 }), false);
  });

  it('returns false for null', () => {
    assert.equal(isRecurring(null), false);
  });

  it('returns false for undefined', () => {
    assert.equal(isRecurring(undefined), false);
  });

  it('returns false for empty object', () => {
    assert.equal(isRecurring({}), false);
  });
});

// ── getIntervalLabel ────────────────────────

describe('getIntervalLabel', () => {
  it('month → Monthly', () => {
    assert.equal(getIntervalLabel({ recurringInterval: 'month' }), 'Monthly');
  });

  it('year → Yearly', () => {
    assert.equal(getIntervalLabel({ recurring_interval: 'year' }), 'Yearly');
  });

  it('week → Weekly', () => {
    assert.equal(getIntervalLabel({ recurringInterval: 'week' }), 'Weekly');
  });

  it('day → Daily', () => {
    assert.equal(getIntervalLabel({ recurring_interval: 'day' }), 'Daily');
  });

  it('every 3 months', () => {
    assert.equal(
      getIntervalLabel({ recurringInterval: 'month', recurringIntervalCount: 3 }),
      'Every 3 months'
    );
  });

  it('every 2 years (snake_case)', () => {
    assert.equal(
      getIntervalLabel({ recurring_interval: 'year', recurring_interval_count: 2 }),
      'Every 2 years'
    );
  });

  it('every 6 weeks', () => {
    assert.equal(
      getIntervalLabel({ recurringInterval: 'week', recurringIntervalCount: 6 }),
      'Every 6 weeks'
    );
  });

  it('every 14 days', () => {
    assert.equal(
      getIntervalLabel({ recurring_interval: 'day', recurring_interval_count: 14 }),
      'Every 14 days'
    );
  });

  it('unknown interval with count 1', () => {
    assert.equal(getIntervalLabel({ recurringInterval: 'quarter' }), 'Per quarter');
  });

  it('unknown interval with count > 1', () => {
    assert.equal(
      getIntervalLabel({ recurringInterval: 'quarter', recurringIntervalCount: 2 }),
      'Every 2 quarters'
    );
  });

  it('returns empty string for null', () => {
    assert.equal(getIntervalLabel(null), '');
  });

  it('returns empty string for no interval', () => {
    assert.equal(getIntervalLabel({ type: 'one_time' }), '');
  });
});

// ── hasCompareAt ────────────────────────────

describe('hasCompareAt', () => {
  it('returns true when compareAtAmount > amount (camelCase)', () => {
    assert.equal(hasCompareAt({ amount: 1500, compareAtAmount: 2000 }), true);
  });

  it('returns true with snake_case', () => {
    assert.equal(hasCompareAt({ amount: 1500, compare_at_amount: 2000 }), true);
  });

  it('returns false when compareAtAmount equals amount', () => {
    assert.equal(hasCompareAt({ amount: 2000, compareAtAmount: 2000 }), false);
  });

  it('returns false when compareAtAmount < amount', () => {
    assert.equal(hasCompareAt({ amount: 2000, compareAtAmount: 1500 }), false);
  });

  it('returns false when compareAtAmount is 0', () => {
    assert.equal(hasCompareAt({ amount: 1500, compareAtAmount: 0 }), false);
  });

  it('returns false when no compareAtAmount', () => {
    assert.equal(hasCompareAt({ amount: 1500 }), false);
  });

  it('returns false for null', () => {
    assert.equal(hasCompareAt(null), false);
  });
});

// ── getDiscountPercent ──────────────────────

describe('getDiscountPercent', () => {
  it('25% off (camelCase)', () => {
    assert.equal(getDiscountPercent({ amount: 1500, compareAtAmount: 2000 }), 25);
  });

  it('50% off (snake_case)', () => {
    assert.equal(getDiscountPercent({ amount: 1000, compare_at_amount: 2000 }), 50);
  });

  it('rounds to nearest integer', () => {
    assert.equal(getDiscountPercent({ amount: 1999, compareAtAmount: 2999 }), 33);
  });

  it('returns 0 when no compare-at', () => {
    assert.equal(getDiscountPercent({ amount: 1500 }), 0);
  });

  it('returns 0 for null', () => {
    assert.equal(getDiscountPercent(null), 0);
  });
});

// ── getSavingsAmount ────────────────────────

describe('getSavingsAmount', () => {
  it('calculates savings in cents (camelCase)', () => {
    assert.equal(getSavingsAmount({ amount: 1500, compareAtAmount: 2000 }), 500);
  });

  it('calculates savings in cents (snake_case)', () => {
    assert.equal(getSavingsAmount({ amount: 500, compare_at_amount: 3000 }), 2500);
  });

  it('returns 0 when no compare-at', () => {
    assert.equal(getSavingsAmount({ amount: 1500 }), 0);
  });

  it('returns 0 for null', () => {
    assert.equal(getSavingsAmount(null), 0);
  });
});

// ── getPriceTypeLabel ───────────────────────

describe('getPriceTypeLabel', () => {
  it('Subscription for recurring', () => {
    assert.equal(getPriceTypeLabel({ type: 'recurring', recurringInterval: 'month' }), 'Subscription');
  });

  it('One-time for non-recurring', () => {
    assert.equal(getPriceTypeLabel({ type: 'one_time', amount: 1999 }), 'One-time');
  });

  it('One-time for empty object', () => {
    assert.equal(getPriceTypeLabel({}), 'One-time');
  });

  it('empty string for null', () => {
    assert.equal(getPriceTypeLabel(null), '');
  });

  it('empty string for undefined', () => {
    assert.equal(getPriceTypeLabel(undefined), '');
  });
});

// ── isFree ──────────────────────────────────

describe('isFree', () => {
  it('returns true for amount 0', () => {
    assert.equal(isFree({ amount: 0 }), true);
  });

  it('returns true when amount is missing', () => {
    assert.equal(isFree({}), true);
  });

  it('returns false for non-zero amount', () => {
    assert.equal(isFree({ amount: 1999 }), false);
  });

  it('returns false for null', () => {
    assert.equal(isFree(null), false);
  });

  it('returns false for undefined', () => {
    assert.equal(isFree(undefined), false);
  });
});
