import { View } from 'react-native';
import { useTheme } from 'styled-components/native';
import { ProductCardSkeleton } from '@design-system/ProductCard';

export const FeedSkeleton = () => {
  const { spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel="Loading products"
      style={{ gap: spacing.lg }}
    >
      <ProductCardSkeleton />
      <ProductCardSkeleton />
    </View>
  );
};
