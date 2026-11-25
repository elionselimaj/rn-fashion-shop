import { isApproved } from '../../src/constants/catalogue.ts';

const API_URL = 'https://dummyjson.com';
const TIMEOUT_MS = 8000;

/** A failure with the status the client should get. */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const parseProductId = (value: unknown) => {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    throw new HttpError(400, 'productId must be an integer');
  }
  if (!isApproved(value)) throw new HttpError(404, 'Unknown product');
  return value;
};

/** Reads fields of a product from its source, which the app cannot alter. */
export const fetchProduct = async (productId: number, fields: string[]) => {
  const response = await fetch(
    `${API_URL}/products/${productId}?select=${fields.join(',')}`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  ).catch(() => {
    throw new HttpError(502, 'Product service unavailable');
  });
  if (!response.ok) throw new HttpError(502, 'Product service failed');
  return (await response.json()) as Record<string, unknown>;
};
