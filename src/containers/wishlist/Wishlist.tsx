import { FlashList } from '@shopify/flash-list';
import type { ListRenderItem } from '@shopify/flash-list';
import { router } from 'expo-router';
import type { FC } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { useProducts } from '@api/useProductsService';
import { CATEGORY_LABELS } from '@constants/catalogue';
import { Message, ProductRow } from '@containers/common';
import { IconButton } from '@design-system/IconButton';
import { ProductCardSkeleton } from '@design-system/ProductCard';
import { Text } from '@design-system/Text';
import { useWishlistIds } from '@state/wishlist';
import type { Product } from '@typings/product';
import { formatPrice } from '@utils/formatting';
import { useRetryOnFocus } from '@hooks/useRetryOnFocus';

const keyExtractor = ({ id }: Product) => String(id);

const renderItem: ListRenderItem<Product> = ({ item }) => (
  <ProductRow
    id={item.id}
    title={item.title}
    category={CATEGORY_LABELS[item.category]}
    price={formatPrice(item.price)}
    image={item.images[0]}
  />
);

const Separator = styled.View`
  height: ${({ theme }) => theme.spacing.lg}px;
`;

export const Wishlist: FC = () => {
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  const ids = useWishlistIds();
  const { products, isPending, isError, refetch } = useProducts('all');
  useRetryOnFocus(isError, refetch);

  // the store keeps ids only: prices and titles come from the server cache
  const saved = ids
    .map(id => products.find(product => product.id === id))
    .filter(product => product !== undefined);

  const renderEmpty = () => {
    if (ids.length === 0) {
      return (
        <Message
          title="Nothing saved yet"
          description="Swipe a piece to the left to keep it here."
          actionLabel="Explore"
          onAction={router.back}
        />
      );
    }
    if (isPending) return <ProductCardSkeleton />;
    return (
      <Message
        title={isError ? 'Something went wrong' : 'No longer available'}
        description="We could not load the pieces you saved."
        onAction={refetch}
      />
    );
  };

  return (
    <Screen style={{ paddingTop: insets.top }}>
      <Header>
        <IconButton icon="back" label="Back" onPress={router.back} />
        <Text type="title" accessibilityRole="header">
          Wishlist
        </Text>
      </Header>
      <FlashList
        data={saved}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={renderEmpty()}
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: insets.bottom + spacing.lg,
        }}
      />
    </Screen>
  );
};

const Screen = styled.View`
  flex: 1;
`;

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 0 ${({ theme }) => theme.spacing.xs}px;
`;
