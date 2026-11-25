import { handleURLCallback } from '@stripe/stripe-react-native';
import { STRIPE_RETURN_PATH } from '@constants/checkout';

type SystemPath = {
  path: string;
  initial: boolean;
};

/** A return from 3D Secure belongs to Stripe: it must not open a screen. */
export const redirectSystemPath = async ({ path, initial }: SystemPath) => {
  if (!path.includes(STRIPE_RETURN_PATH)) return path;
  await handleURLCallback(path).catch(() => false);
  return initial ? '/' : null;
};
