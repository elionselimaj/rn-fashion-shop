import { ApiError } from './Api';

const SERVER_URL =
  process.env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:4242';

export type PaymentIntentResponse = {
  clientSecret: string;
  publishableKey: string;
};

/** Sends the product only: the server decides the price. */
export const createPaymentIntent = async (
  productId: number,
): Promise<PaymentIntentResponse> => {
  const path = '/payment-intent';
  const response = await fetch(`${SERVER_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });
  if (!response.ok) throw new ApiError(response.status, path);
  return response.json();
};
