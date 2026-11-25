import { FlashList } from '@shopify/flash-list';
import type { FlashListRef, ListRenderItem } from '@shopify/flash-list';
import { BlurTargetView } from 'expo-blur';
import { useRef, useState } from 'react';
import type { ComponentRef, FC } from 'react';
import { RefreshControl, View } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { useProducts } from '@api/useProductsService';
import { CATEGORY_LABELS } from '@constants/catalogue';
import type { CategoryFilter } from '@constants/catalogue';
import { Message, ProductRow } from '@containers/common';
import type { Product } from '@typings/product';
import { formatPrice } from '@utils/formatting';
import { useRetryOnFocus } from '@hooks/useRetryOnFocus';
import { CategoryChips } from './CategoryChips';
import { FeedHeader, useFeedHeaderHeight } from './FeedHeader';
import { FeedSkeleton } from './FeedSkeleton';

const AnimatedFlashList = Animated.createAnimatedComponent(FlashList<Product>);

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

export const Feed: FC = () => {
  const insets = useSafeAreaInsets();
  const headerHeight = useFeedHeaderHeight();
  const { colors, spacing } = useTheme();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [isPulled, setIsPulled] = useState(false);
  const { products, isPending, isError, refetch } = useProducts(filter);
  useRetryOnFocus(isError, refetch);
  const listRef = useRef<FlashListRef<Product>>(null);
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const scrollY = useSharedValue(0);

  const onScroll = useAnimatedScrollHandler(event => {
    scrollY.set(event.contentOffset.y);
  });

  const onFilterChange = (value: CategoryFilter) => {
    setFilter(value);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  };

  // only a pull shows the spinner, not a refetch in the background
  const onRefresh = async () => {
    setIsPulled(true);
    await refetch();
    setIsPulled(false);
  };

  return (
    <Screen>
      <BlurTarget ref={blurTarget}>
        <AnimatedFlashList
          ref={listRef}
          data={products}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          onScroll={onScroll}
          scrollEventThrottle={16}
          // the filter replaces the list: there is no position to keep
          maintainVisibleContentPosition={{ disabled: true }}
          ItemSeparatorComponent={Separator}
          ListEmptyComponent={
            isPending ? (
              <FeedSkeleton />
            ) : (
              <Message
                title={isError ? 'Something went wrong' : 'Nothing here yet'}
                description={
                  isError
                    ? 'We could not load the collection. Check your connection.'
                    : 'New pieces are on their way.'
                }
                onAction={refetch}
              />
            )
          }
          refreshControl={
            <RefreshControl
              refreshing={isPulled}
              onRefresh={onRefresh}
              progressViewOffset={headerHeight}
              tintColor={colors.text}
              colors={[colors.onPrimary]}
              progressBackgroundColor={colors.primary}
            />
          }
          contentContainerStyle={{
            paddingTop: headerHeight + spacing.sm,
            paddingBottom: insets.bottom + spacing.lg,
            paddingHorizontal: spacing.md,
          }}
        />
      </BlurTarget>
      <FeedHeader scrollY={scrollY} blurTarget={blurTarget}>
        <CategoryChips value={filter} onChange={onFilterChange} />
      </FeedHeader>
    </Screen>
  );
};

const Screen = styled.View`
  flex: 1;
`;

const BlurTarget = styled(BlurTargetView)`
  flex: 1;
  background-color: ${({ theme }) => theme.colors.background};
`;
