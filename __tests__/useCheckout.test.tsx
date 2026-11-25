import {
  initPaymentSheet,
  presentPaymentSheet,
} from '@stripe/stripe-react-native';
import { act, renderHook } from '@testing-library/react-native';
import type { FC, ReactNode } from 'react';
import { ThemeProvider } from 'styled-components/native';
import { useCheckout } from '../src/containers/checkout/useCheckout';
import { lightTheme } from '../src/theme/theme';

jest.mock('@stripe/stripe-react-native', () => ({
  initStripe: jest.fn(() => Promise.resolve()),
  initPaymentSheet: jest.fn(),
  presentPaymentSheet: jest.fn(),
  PaymentSheetError: { Failed: 'Failed', Canceled: 'Canceled' },
}));

const mockHaptics = { success: jest.fn(), error: jest.fn() };
jest.mock('../src/hooks/useHaptics', () => ({
  useHaptics: () => mockHaptics,
}));

const fetchMock = jest.spyOn(globalThis, 'fetch');
const onSuccess = jest.fn();

const Wrapper: FC<{ children: ReactNode }> = ({ children }) => (
  <ThemeProvider theme={lightTheme}>{children}</ThemeProvider>
);

const renderCheckout = () =>
  renderHook(() => useCheckout(172, onSuccess), { wrapper: Wrapper });

const presents = (error?: { code: string; message: string }) =>
  jest.mocked(presentPaymentSheet).mockResolvedValue({ error } as never);

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(initPaymentSheet).mockResolvedValue({} as never);
  presents();
  fetchMock.mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({ clientSecret: 'secret', publishableKey: 'pk_test_1' }),
  } as Response);
});

describe('useCheckout', () => {
  it('sends the product only, never an amount', async () => {
    const { result } = await renderCheckout();
    await act(() => result.current.buy());
    const body = fetchMock.mock.calls[0]?.[1]?.body;
    expect(JSON.parse(String(body))).toEqual({ productId: 172 });
  });

  it('succeeds', async () => {
    const { result } = await renderCheckout();
    expect(result.current.status).toBe('idle');
    await act(() => result.current.buy());
    expect(result.current.status).toBe('success');
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(mockHaptics.success).toHaveBeenCalledTimes(1);
  });

  it('is loading while the sheet is open', async () => {
    let close = () => {};
    jest.mocked(presentPaymentSheet).mockReturnValue(
      new Promise(resolve => {
        close = () => resolve({} as never);
      }),
    );
    const { result } = await renderCheckout();
    await act(async () => void result.current.buy());
    expect(result.current.status).toBe('loading');
    await act(async () => close());
    expect(result.current.status).toBe('success');
  });

  it('treats closing the sheet as cancelled, not as an error', async () => {
    presents({ code: 'Canceled', message: 'closed' });
    const { result } = await renderCheckout();
    await act(() => result.current.buy());
    expect(result.current.status).toBe('cancelled');
    expect(mockHaptics.error).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('shows why a payment or its 3D Secure check failed', async () => {
    presents({ code: 'Failed', message: 'Your card was declined.' });
    const { result } = await renderCheckout();
    await act(() => result.current.buy());
    expect(result.current.status).toBe('failed');
    expect(result.current.errorMessage).toBe('Your card was declined.');
    expect(mockHaptics.error).toHaveBeenCalledTimes(1);
  });

  it('fails without opening the sheet when the server is down', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    const { result } = await renderCheckout();
    await act(() => result.current.buy());
    expect(result.current.status).toBe('failed');
    expect(presentPaymentSheet).not.toHaveBeenCalled();
  });

  it('fails when the sheet cannot be set up', async () => {
    jest
      .mocked(initPaymentSheet)
      .mockResolvedValue({ error: { code: 'Failed', message: 'x' } } as never);
    const { result } = await renderCheckout();
    await act(() => result.current.buy());
    expect(result.current.status).toBe('failed');
    expect(presentPaymentSheet).not.toHaveBeenCalled();
  });

  it('starts one payment for two fast taps', async () => {
    const { result } = await renderCheckout();
    await act(() => Promise.all([result.current.buy(), result.current.buy()]));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
