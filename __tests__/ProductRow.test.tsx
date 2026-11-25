import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from 'styled-components/native';
import { ProductRow } from '../src/containers/common';
import { useWishlistStore } from '../src/state/wishlist/wishlistStore';
import { lightTheme } from '../src/theme/theme';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const renderRow = () =>
  render(
    <GestureHandlerRootView>
      <QueryClientProvider
        client={
          new QueryClient({
            defaultOptions: { queries: { gcTime: Infinity, retry: false } },
          })
        }
      >
        <ThemeProvider theme={lightTheme}>
          <ProductRow
            id={172}
            title="Blue handbag"
            category="Bags"
            price="$49.99"
          />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>,
  );

beforeEach(() => useWishlistStore.setState({ ids: [] }));

// a press also prefetches the product
jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));

describe('ProductRow', () => {
  it('shows the product', async () => {
    await renderRow();
    expect(screen.getByText('Blue handbag')).toBeTruthy();
    expect(screen.getByText('$49.99')).toBeTruthy();
  });

  it('opens the detail screen on tap', async () => {
    await renderRow();
    await fireEvent.press(screen.getByLabelText('Blue handbag, $49.99'));
    expect(router.push).toHaveBeenCalledWith(
      { pathname: '/product/[id]', params: { id: 172 } },
      { dangerouslySingular: true },
    );
  });

  it('saves from the heart and announces the new state', async () => {
    await renderRow();
    const heart = () => screen.getByLabelText('Wishlist, Blue handbag');
    expect(heart().props.accessibilityState).toMatchObject({ selected: false });
    await fireEvent.press(heart());
    expect(useWishlistStore.getState().ids).toEqual([172]);
    expect(heart().props.accessibilityState).toMatchObject({ selected: true });
  });
});
