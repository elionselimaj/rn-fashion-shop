import type { FC } from 'react';
import { useTheme } from 'styled-components/native';
import { Icon } from '@design-system/Icon';
import { PressableFeedback } from '@design-system/PressableFeedback';

type WishlistHeartProps = {
  title: string;
  isWishlisted: boolean;
  onPress: () => void;
};

const SIZE = 48;

/** The state at rest, and the way to save for anyone who cannot swipe. */
export const WishlistHeart: FC<WishlistHeartProps> = ({
  title,
  isWishlisted,
  onPress,
}) => {
  const { radii, spacing } = useTheme();
  return (
    <PressableFeedback
      onPress={onPress}
      accessibilityLabel={`Wishlist, ${title}`}
      accessibilityState={{ selected: isWishlisted }}
      style={{
        position: 'absolute',
        top: spacing.xs,
        right: spacing.xs,
        width: SIZE,
        height: SIZE,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radii.pill,
      }}
    >
      <Icon
        name={isWishlisted ? 'heartFilled' : 'heart'}
        color={isWishlisted ? 'wishlisted' : 'onPhoto'}
      />
    </PressableFeedback>
  );
};
