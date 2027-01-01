// Same price and conservative availability rules as the storefront.
export function effectivePrice(product) {
  return Number(product.discountPrice || product.price);
}
export function availability(product) {
  const stock = product.stock;
  const variants = Object.values(product.parsedImg?.colorStock || product.colorStock || {});
  if (stock == null || String(stock).trim() === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) return null;
  if (Number(stock) > 0 && variants.length && !variants.some(n => Number(n) > 0)) return null;
  return Number(stock) > 0 ? 'in_stock' : 'out_of_stock';
}
export const affordablePath = '/artificial-jewellery-under-2000';
export function affordableProducts(products) {
  return products.filter(p => availability(p) === 'in_stock' && effectivePrice(p) > 0 && effectivePrice(p) < 2000).sort((a,b) => effectivePrice(a)-effectivePrice(b));
}

export function stockPriceRange(products) {
  const prices = products.filter(p => availability(p) === 'in_stock')
    .map(effectivePrice).filter(n => Number.isFinite(n) && n > 0);
  if (!prices.length) return null;
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  return 'Rs. ' + low.toLocaleString('en-PK') +
    (high === low ? '' : '–' + high.toLocaleString('en-PK'));
}

// Commercial comparisons use the same available stock and effective price as product cards.
export function inStockPricedProducts(products) {
  return products.filter(p => availability(p) === 'in_stock' &&
    Number.isFinite(effectivePrice(p)) && effectivePrice(p) > 0)
    .sort((a, b) => effectivePrice(a) - effectivePrice(b));
}

export function collectionPriceComparison(products, slug) {
  const available = inStockPricedProducts(products.filter(p => p.collectionSlug === slug));
  return { range: stockPriceRange(available), example: available[0] ?? null };
}
