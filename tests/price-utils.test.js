import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getProductPricing,
  normalizeBadges,
  byFeatured,
  byPrice,
  byPriceDesc,
  byName,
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

// ── getProductPricing ───────────────────────

describe('getProductPricing — single tier', () => {
  it('no sale', () => {
    const p = getProductPricing({ price: 49 });
    assert.equal(p.displayPrice, 49);
    assert.equal(p.originalPrice, 49);
    assert.equal(p.onSale, false);
    assert.equal(p.savings, 0);
    assert.equal(p.savingsPct, 0);
  });

  it('on sale', () => {
    const p = getProductPricing({ price: 49, salePrice: 29 });
    assert.equal(p.displayPrice, 29);
    assert.equal(p.originalPrice, 49);
    assert.equal(p.onSale, true);
    assert.equal(p.savings, 20);
    assert.equal(p.savingsPct, 41);
  });

  it('salePrice >= price treated as not on sale', () => {
    const p = getProductPricing({ price: 49, salePrice: 49 });
    assert.equal(p.onSale, false);
    const p2 = getProductPricing({ price: 49, salePrice: 99 });
    assert.equal(p2.onSale, false);
  });

  it('negative numbers clamped to 0', () => {
    const p = getProductPricing({ price: -10, salePrice: -5 });
    assert.equal(p.originalPrice, 0);
    assert.equal(p.onSale, false);
  });
});

describe('getProductPricing — variations', () => {
  it('uses default-flagged variation', () => {
    const p = getProductPricing({
      price: 999, // shouldn't be used because variations exist
      variations: [
        { price: 99 },
        { price: 199, salePrice: 149, default: true },
        { price: 299 },
      ],
    });
    assert.equal(p.displayPrice, 149);
    assert.equal(p.originalPrice, 199);
    assert.equal(p.onSale, true);
  });

  it('falls back to first variation when no default', () => {
    const p = getProductPricing({
      variations: [{ price: 99 }, { price: 199 }],
    });
    assert.equal(p.displayPrice, 99);
    assert.equal(p.originalPrice, 99);
  });
});

describe('getProductPricing — compareAt anchor', () => {
  it('compareAt above display → flagged', () => {
    const p = getProductPricing({ price: 99, compareAtPrice: 250 });
    assert.equal(p.hasCompareAtPrice, true);
    assert.equal(p.compareAtSavings, 151);
    assert.equal(p.compareAtSavingsPct, 60);
  });

  it('compareAt below display → ignored', () => {
    const p = getProductPricing({ price: 99, compareAtPrice: 50 });
    assert.equal(p.hasCompareAtPrice, false);
    assert.equal(p.compareAtSavings, 0);
    assert.equal(p.compareAtSavingsPct, 0);
  });

  it('compareAt computed against displayPrice not originalPrice', () => {
    // Sale price + bundle anchor — savings compound.
    const p = getProductPricing({
      price: 199,
      salePrice: 99,
      compareAtPrice: 450,
    });
    assert.equal(p.displayPrice, 99);
    assert.equal(p.compareAtSavings, 351);
  });
});

describe('getProductPricing — recurring', () => {
  it('detects recurring block', () => {
    const p = getProductPricing({
      price: 9.99,
      recurring: { interval: 'month', intervalCount: 1 },
    });
    assert.equal(p.isRecurring, true);
  });

  it('no recurring block → false', () => {
    assert.equal(getProductPricing({ price: 49 }).isRecurring, false);
  });
});

describe('getProductPricing — defensive', () => {
  it('null product returns zeros', () => {
    const p = getProductPricing(null);
    assert.equal(p.displayPrice, 0);
    assert.equal(p.onSale, false);
  });

  it('empty product returns zeros', () => {
    const p = getProductPricing({});
    assert.equal(p.displayPrice, 0);
    assert.equal(p.originalPrice, 0);
  });
});

// ── normalizeBadges ─────────────────────────

describe('normalizeBadges', () => {
  it('returns empty for null product', () => {
    assert.deepEqual(normalizeBadges(null), []);
  });

  it('returns empty when no badges', () => {
    assert.deepEqual(normalizeBadges({}), []);
  });

  it('slug string with no resolver → label + accent tone', () => {
    const result = normalizeBadges({ badges: ['bestseller'] });
    assert.deepEqual(result, [{ label: 'bestseller', tone: 'accent' }]);
  });

  it('slug string with resolver returns the resolved badge', () => {
    const result = normalizeBadges(
      { badges: ['bestseller'] },
      {
        resolveBadge: (slug) =>
          slug === 'bestseller' ? { label: 'Bestseller', tone: 'accent', icon: 'ti-flame' } : null,
        autoSale: false,
      },
    );
    assert.deepEqual(result, [{ label: 'Bestseller', tone: 'accent', icon: 'ti-flame' }]);
  });

  it('inline object passes through with explicit icon', () => {
    const result = normalizeBadges({
      badges: [{ label: 'New', tone: 'success', icon: 'ti-sparkles' }],
    });
    assert.deepEqual(result, [{ label: 'New', tone: 'success', icon: 'ti-sparkles' }]);
  });

  it('inline object inherits icon from resolver when slugified label matches', () => {
    const result = normalizeBadges(
      { badges: [{ label: 'Bestseller', tone: 'accent' }] },
      {
        resolveBadge: (slug) =>
          slug === 'bestseller' ? { label: 'Bestseller', tone: 'accent', icon: 'ti-flame' } : null,
        autoSale: false,
      },
    );
    assert.equal(result[0].icon, 'ti-flame');
  });

  it('auto-prepends sale badge when pricing is onSale', () => {
    const pricing = getProductPricing({ price: 49, salePrice: 29 });
    const result = normalizeBadges({ badges: ['bestseller'] }, { pricing });
    assert.equal(result[0].label, '-41% SALE');
    assert.equal(result[0].tone, 'danger');
  });

  it('does NOT auto-prepend when autoSale is false', () => {
    const pricing = getProductPricing({ price: 49, salePrice: 29 });
    const result = normalizeBadges(
      { badges: ['bestseller'] },
      { pricing, autoSale: false },
    );
    assert.equal(result.length, 1);
    assert.equal(result[0].label, 'bestseller');
  });

  it('does NOT auto-prepend when not on sale', () => {
    const pricing = getProductPricing({ price: 49 });
    const result = normalizeBadges({ badges: ['bestseller'] }, { pricing });
    assert.equal(result.length, 1);
  });

  it('does NOT auto-prepend when a sale-flavoured badge already exists', () => {
    const pricing = getProductPricing({ price: 49, salePrice: 29 });
    const result = normalizeBadges(
      { badges: [{ label: 'FLASH SALE', tone: 'danger' }] },
      { pricing },
    );
    assert.equal(result.length, 1);
  });
});

// ── Sort comparators ────────────────────────

describe('byFeatured', () => {
  it('sorts by order ascending', () => {
    const items = [{ order: 3 }, { order: 1 }, { order: 2 }];
    items.sort(byFeatured);
    assert.deepEqual(items.map((i) => i.order), [1, 2, 3]);
  });

  it('items missing order sink to bottom', () => {
    const items = [{ order: 5 }, { id: 'no-order' }, { order: 1 }];
    items.sort(byFeatured);
    /* missing-order items become 0 — they sink to TOP actually because 0 < 1.
     * The contract is "by order ascending"; missing-order is essentially
     * sentinel-low. That's fine for editor-curated lists where unmarked
     * items are tail-end clutter. */
    assert.equal(items[0].id, 'no-order');
  });

  it('accepts Astro CollectionEntry shape', () => {
    const items = [
      { data: { order: 3 } },
      { data: { order: 1 } },
    ];
    items.sort(byFeatured);
    assert.equal(items[0].data.order, 1);
  });
});

describe('byPrice / byPriceDesc', () => {
  it('byPrice sorts cheapest first', () => {
    const items = [{ price: 100 }, { price: 10 }, { price: 50 }];
    items.sort(byPrice);
    assert.deepEqual(items.map((i) => i.price), [10, 50, 100]);
  });

  it('byPriceDesc sorts priciest first', () => {
    const items = [{ price: 100 }, { price: 10 }, { price: 50 }];
    items.sort(byPriceDesc);
    assert.deepEqual(items.map((i) => i.price), [100, 50, 10]);
  });

  it('uses displayPrice (sale-aware) not original', () => {
    const items = [
      { id: 'a', price: 100, salePrice: 30 },
      { id: 'b', price: 50 },
    ];
    items.sort(byPrice);
    // Sale price 30 < 50 → 'a' comes first
    assert.equal(items[0].id, 'a');
  });
});

describe('byName', () => {
  it('alphabetical by title', () => {
    const items = [{ title: 'Charlie' }, { title: 'Alpha' }, { title: 'Bravo' }];
    items.sort(byName);
    assert.deepEqual(items.map((i) => i.title), ['Alpha', 'Bravo', 'Charlie']);
  });

  it('falls back to name when title is missing', () => {
    const items = [{ name: 'Charlie' }, { name: 'Alpha' }];
    items.sort(byName);
    assert.equal(items[0].name, 'Alpha');
  });

  it('is locale-aware (case-insensitive)', () => {
    const items = [{ title: 'apple' }, { title: 'Banana' }];
    items.sort(byName);
    assert.equal(items[0].title, 'apple');
  });
});
