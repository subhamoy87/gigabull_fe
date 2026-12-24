/**
 * Shared helpers for ordering Homepage Featured products by admin-chosen serial number.
 * Serial numbers are 1-based (#1, #2, #3...) and always normalized with no gaps or duplicates.
 */

export function sortFeaturedProducts(products, featuredOrder = []) {
  if (!Array.isArray(products) || products.length === 0) return [];
  if (!Array.isArray(featuredOrder) || featuredOrder.length === 0) {
    return [...products];
  }

  const orderMap = new Map();
  featuredOrder.forEach((slug, idx) => {
    if (typeof slug === 'string' && slug && !orderMap.has(slug)) {
      orderMap.set(slug, idx);
    }
  });

  return products
    .map((product, originalIndex) => ({
      product,
      originalIndex,
      rank: orderMap.has(product.slug)
        ? orderMap.get(product.slug)
        : Number.MAX_SAFE_INTEGER,
    }))
    .sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.originalIndex - b.originalIndex;
    })
    .map((entry) => entry.product);
}

/**
 * Returns the canonical ordered list of slugs for currently featured products.
 */
export function getOrderedFeaturedSlugs(featuredProducts, featuredOrder = []) {
  return sortFeaturedProducts(featuredProducts, featuredOrder)
    .map((p) => p.slug)
    .filter(Boolean);
}

/**
 * Moves `slug` to the target 1-based serial position inside `orderedSlugs`.
 * If `slug` is not present yet, it is inserted at the target position.
 */
export function moveFeaturedSlugToPosition(orderedSlugs, slug, targetSerialNo) {
  if (!slug) return Array.isArray(orderedSlugs) ? [...orderedSlugs] : [];
  const filtered = (Array.isArray(orderedSlugs) ? orderedSlugs : []).filter(
    (item) => item && item !== slug
  );
  const maxPos = filtered.length + 1;
  const parsed = Number.parseInt(targetSerialNo, 10);
  const clamped = Number.isNaN(parsed)
    ? maxPos
    : Math.min(Math.max(parsed, 1), maxPos);

  filtered.splice(clamped - 1, 0, slug);
  return filtered;
}
