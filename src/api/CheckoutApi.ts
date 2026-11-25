import { postToServer } from './postToServer';

export type PaymentIntentResponse = {
  clientSecret: string;
  publishableKey: string;
};

/** Sends the product only: the server decides the price. */
export const createPaymentIntent = async (
  productId: number,
): Promise<PaymentIntentResponse> => {
  const response = await postToServer('/payment-intent', { productId });
  return response.json();
};
