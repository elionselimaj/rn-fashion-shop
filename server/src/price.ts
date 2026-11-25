import { isApproved } from '../../src/constants/catalogue.ts';

const API_URL = 'https://dummyjson.com';
const TIMEOUT_MS = 8000;

export const CURRENCY = 'usd';

/** A failure with the status the client should get. */
export class CheckoutError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Dollars to cents. Rounded, since 19.99 * 100 is not exactly 1999. */
export const toMinorUnits = (price: number) => Math.round(price * 100);

export const parseProductId = (value: unknown) => {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new CheckoutError(400, 'productId must be an integer');
  }
  if (!isApproved(value)) throw new CheckoutError(404, 'Unknown product');
  return value;
};

/** The price comes from the product source, never from the app. */
export const fetchAmount = async (productId: number) => {
  const response = await fetch(
    `${API_URL}/products/${productId}?select=price`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  ).catch(() => {
    throw new CheckoutError(502, 'Product service unavailable');
  });
  if (!response.ok) throw new CheckoutError(502, 'Product service failed');

  const { price } = (await response.json()) as { price?: unknown };
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    throw new CheckoutError(502, 'Product has no valid price');
  }
  return toMinorUnits(price);
};
