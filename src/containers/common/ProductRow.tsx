import { router } from 'expo-router';
import { memo } from 'react';
import { usePrefetchProduct } from '@api/useProductsService';
import { PressableFeedback } from '@design-system/PressableFeedback';
import { ProductCard } from '@design-system/ProductCard';
import { useHaptics } from '@hooks/useHaptics';
import { useIsWishlisted, useToggleWishlist } from '@state/wishlist';
import { SwipeToWishlist } from './SwipeToWishlist';
import { WishlistHeart } from './WishlistHeart';

type ProductRowProps = {
  id: number;
  title: string;
  category: string;
  price: string;
  image?: string;
};

/** A product in a list: tap to open it, swipe left to save it. */
export const ProductRow = memo<ProductRowProps>(
  ({ id, title, category, price, image }) => {
    const isWishlisted = useIsWishlisted(id);
    const toggle = useToggleWishlist();
    const prefetch = usePrefetchProduct();
    const haptics = useHaptics();

    const onToggle = () => {
      if (!isWishlisted) haptics.confirm();
      toggle(id);
    };

    return (
      <SwipeToWishlist id={id} isWishlisted={isWishlisted} onToggle={onToggle}>
        <PressableFeedback
          accessibilityLabel={`${title}, ${price}`}
          onPressIn={() => prefetch(id)}
          onPress={() =>
            router.push(
              { pathname: '/product/[id]', params: { id } },
              // a quick double tap must not open the product twice
              { dangerouslySingular: true },
            )
          }
        >
          <ProductCard
            title={title}
            category={category}
            price={price}
            image={image}
          />
        </PressableFeedback>
        <WishlistHeart
          title={title}
          isWishlisted={isWishlisted}
          onPress={onToggle}
        />
      </SwipeToWishlist>
    );
  },
);

ProductRow.displayName = 'ProductRow';
