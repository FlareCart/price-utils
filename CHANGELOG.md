# Changelog

All notable changes to `@flarecart/price-utils` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-12-22

The first release under FlareCart's name. The same code was published as
`@arraypress/price-utils` 1.1.0, which is now deprecated in its favour.

## [1.1.0], as `@arraypress/price-utils`

### Added

- **`getProductPricing(product)`** — pure-math pricing summary for an
  entire product. Returns numeric fields (`displayPrice`,
  `originalPrice`, `onSale`, `savings`, `savingsPct`, `isRecurring`,
  `hasCompareAtPrice`, `compareAtSavings`, `compareAtSavingsPct`).
  No formatted strings — pair with `@flarecart/stripe-currencies`
  for formatting.

  Resolves the display tier for products with `variations`
  (default-flagged tier, falling back to first), detects on-sale
  with `salePrice < price && both > 0`, clamps percentages to
  0–100, and computes compareAt savings against the post-sale
  display price so sale + bundle savings compound correctly.

- **`normalizeBadges(product, options?)`** — coerces a mixed
  badges array (slug strings + inline `{label, tone, icon?}`
  objects) into a consistent normalised shape. Accepts an
  optional `resolveBadge(slug)` callback for looking strings up
  against your theme's badge registry. Auto-prepends a
  `-X% SALE` badge when the product is on sale and no
  sale-flavoured badge already exists.

- **`byFeatured(a, b)`** — sort comparator. Sorts by `order`
  field ascending. Works on raw products and Astro
  `CollectionEntry`-shaped wrappers.

- **`byPrice(a, b)` / `byPriceDesc(a, b)`** — sort comparators
  using the same display-tier resolution as `getProductPricing`,
  so multi-tier products sort by their default tier's price.
  Sale-aware.

- **`byName(a, b)`** — locale-aware alphabetical sort by `title`
  with fallback to `name`.
