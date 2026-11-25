import { router } from 'expo-router';
import type { FC } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { Button } from '@design-system/Button';
import { Text } from '@design-system/Text';
import { useCheckout } from './useCheckout';

type BuyBarProps = {
  productId: number;
};

export const BuyBar: FC<BuyBarProps> = ({ productId }) => {
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  const { status, errorMessage, buy } = useCheckout(productId, () =>
    router.replace('/order-confirmed'),
  );

  return (
    <Bar style={{ paddingBottom: insets.bottom + spacing.sm }}>
      {status === 'cancelled' && (
        <Text type="caption" color="muted" center accessibilityRole="alert">
          Payment cancelled. You were not charged.
        </Text>
      )}
      {errorMessage && (
        <Text type="caption" color="accent" center accessibilityRole="alert">
          {errorMessage}
        </Text>
      )}
      <Button
        label={status === 'failed' ? 'Try again' : 'Buy now'}
        size="lg"
        isLoading={status === 'loading'}
        onPress={buy}
      />
    </Bar>
  );
};

const Bar = styled.View`
  padding: ${({ theme }) => theme.spacing.sm}px
    ${({ theme }) => theme.spacing.md}px 0;
  gap: ${({ theme }) => theme.spacing.sm}px;
  border-top-width: 1px;
  border-top-color: ${({ theme }) => theme.colors.line};
  background-color: ${({ theme }) => theme.colors.background};
`;
