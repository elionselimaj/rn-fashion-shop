import type { FC } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { useProducts } from '@api/useProductsService';
import { Text } from '@design-system/Text';
import { formatPrice } from '@utils/formatting';

// Stands in for the real feed, so theme, fonts, data and cache can be checked.
export const Feed: FC = () => {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { products, isPending, isError } = useProducts('all');

  return (
    <Scroll
      contentContainerStyle={{
        padding: theme.spacing.md,
        paddingTop: insets.top + theme.spacing.md,
        paddingBottom: insets.bottom + theme.spacing.md,
        gap: theme.spacing.sm,
      }}
    >
      <Text type="display">Fashion Shop</Text>
      {isPending && <Text color="muted">Loading…</Text>}
      {isError && <Text color="accent">Could not load the products.</Text>}
      {products.map(({ id, title, price }) => (
        <Text key={id}>
          {title} · {formatPrice(price)}
        </Text>
      ))}
    </Scroll>
  );
};

const Scroll = styled.ScrollView`
  flex: 1;
`;
