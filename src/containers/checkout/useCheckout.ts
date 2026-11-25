import {
  initPaymentSheet,
  initStripe,
  PaymentSheetError,
  presentPaymentSheet,
} from '@stripe/stripe-react-native';
import { useRef, useState } from 'react';
import { useTheme } from 'styled-components/native';
import { createPaymentIntent } from '@api/CheckoutApi';
import {
  CURRENCY,
  MERCHANT_COUNTRY,
  MERCHANT_IDENTIFIER,
  MERCHANT_NAME,
  STRIPE_RETURN_PATH,
  URL_SCHEME,
} from '@constants/checkout';
import { useHaptics } from '@hooks/useHaptics';
import type { Theme } from '@theme/theme';
import { paymentSheetAppearance } from './paymentSheetAppearance';

export type CheckoutState =
  | { status: 'idle' | 'loading' | 'success' | 'cancelled' }
  | { status: 'failed'; message: string };

const GENERIC_ERROR = 'We could not start the payment. Please try again.';

/** Runs one payment. Throws only for what never reached the sheet. */
const pay = async (productId: number, theme: Theme): Promise<CheckoutState> => {
  const { clientSecret, publishableKey } = await createPaymentIntent(productId);

  await initStripe({
    publishableKey,
    merchantIdentifier: MERCHANT_IDENTIFIER,
    urlScheme: URL_SCHEME,
  });

  const init = await initPaymentSheet({
    merchantDisplayName: MERCHANT_NAME,
    paymentIntentClientSecret: clientSecret,
    // a late payment could still fail after the confirmation screen
    allowsDelayedPaymentMethods: false,
    returnURL: `${URL_SCHEME}://${STRIPE_RETURN_PATH}`,
    applePay: { merchantCountryCode: MERCHANT_COUNTRY },
    googlePay: {
      merchantCountryCode: MERCHANT_COUNTRY,
      currencyCode: CURRENCY,
      testEnv: true,
    },
    style: theme.type === 'dark' ? 'alwaysDark' : 'alwaysLight',
    appearance: paymentSheetAppearance(theme),
  });
  if (init.error) return { status: 'failed', message: GENERIC_ERROR };

  // 3D Secure happens inside this call, so it needs no state of its own
  const { error } = await presentPaymentSheet();
  if (!error) return { status: 'success' };
  if (error.code === PaymentSheetError.Canceled) {
    return { status: 'cancelled' };
  }
  return { status: 'failed', message: error.localizedMessage ?? error.message };
};

export const useCheckout = (productId: number, onSuccess: () => void) => {
  const theme = useTheme();
  const haptics = useHaptics();
  const [state, setState] = useState<CheckoutState>({ status: 'idle' });
  // state arrives a render later: two fast taps would both see "idle"
  const isRunning = useRef(false);

  const buy = async () => {
    if (isRunning.current) return;
    isRunning.current = true;
    setState({ status: 'loading' });

    const result = await pay(productId, theme).catch((): CheckoutState => ({
      status: 'failed',
      message: GENERIC_ERROR,
    }));

    isRunning.current = false;
    setState(result);
    if (result.status === 'success') {
      haptics.success();
      onSuccess();
    }
    if (result.status === 'failed') haptics.error();
  };

  return {
    status: state.status,
    errorMessage: state.status === 'failed' ? state.message : undefined,
    buy,
  };
};
