import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { FC } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { useProduct } from '@api/useProductsService';
import { CATEGORY_LABELS } from '@constants/catalogue';
import { BuyBar } from '@containers/checkout';
import { Message, WishlistLink } from '@containers/common';
import { Button } from '@design-system/Button';
import { IconButton } from '@design-system/IconButton';
import { Text } from '@design-system/Text';
import { formatPrice } from '@utils/formatting';
import { useRetryOnFocus } from '@hooks/useRetryOnFocus';
import { Gallery } from './Gallery';
import { ProductSkeleton } from './ProductSkeleton';
import { WishlistButton } from './WishlistButton';

export const ProductDetail: FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  const { product, isPending, isError, refetch } = useProduct(Number(id));
  useRetryOnFocus(isError, refetch);
  const [isZoomed, setIsZoomed] = useState(false);

  return (
    // the photo stays below the status bar: it is light in both themes, so the
    // light icons of the dark theme would not show on it
    <Screen style={{ paddingTop: insets.top }}>
      <ScrollView
        // a zoomed photo takes every drag
        scrollEnabled={!isZoomed}
        contentContainerStyle={{ paddingBottom: spacing.lg }}
      >
        {product && (
          <>
            <Gallery
              images={product.images}
              title={product.title}
              onZoomChange={setIsZoomed}
            />
            <Content>
              <Text type="caption" color="muted">
                {CATEGORY_LABELS[product.category]}
              </Text>
              <Text type="title" accessibilityRole="header">
                {product.title}
              </Text>
              <Text type="title">{formatPrice(product.price)}</Text>
              <Text color="muted">{product.description}</Text>
              <WishlistButton id={product.id} />
              <Button
                label="Ask the stylist"
                variant="ghost"
                onPress={() => router.push(`/stylist/${product.id}`)}
              />
            </Content>
          </>
        )}
        {!product && isPending && <ProductSkeleton />}
        {!product && !isPending && (
          <MessageSlot>
            <Message
              title="Something went wrong"
              description="We could not load this piece. Check your connection."
              onAction={refetch}
            />
          </MessageSlot>
        )}
      </ScrollView>
      {product && <BuyBar productId={product.id} />}
      <Bar style={{ top: insets.top + spacing.sm }} pointerEvents="box-none">
        <IconButton icon="back" label="Back" raised onPress={router.back} />
        <WishlistLink raised />
      </Bar>
    </Screen>
  );
};

const Screen = styled.View`
  flex: 1;
`;

const Content = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

const MessageSlot = styled.View`
  padding-top: 64px;
`;

const Bar = styled.View`
  position: absolute;
  left: ${({ theme }) => theme.spacing.md}px;
  right: ${({ theme }) => theme.spacing.md}px;
  flex-direction: row;
  justify-content: space-between;
`;
