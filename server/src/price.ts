import { fetchProduct, HttpError } from './product.ts';

export const CURRENCY = 'usd';

/** Dollars to cents. Rounded, since 19.99 * 100 is not exactly 1999. */
export const toMinorUnits = (price: number) => Math.round(price * 100);

/** The price comes from the product source, never from the app. */
export const fetchAmount = async (productId: number) => {
  const { price } = await fetchProduct(productId, ['price']);
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    throw new HttpError(502, 'Product has no valid price');
  }
  return toMinorUnits(price);
};
