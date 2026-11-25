import type { FC } from 'react';
import { useTheme } from 'styled-components/native';
import { IconButton } from '@design-system/IconButton';

type WishlistHeartProps = {
  title: string;
  isWishlisted: boolean;
  onPress: () => void;
};

/** The state at rest, and the way to save for anyone who cannot swipe. */
export const WishlistHeart: FC<WishlistHeartProps> = ({
  title,
  isWishlisted,
  onPress,
}) => {
  const { spacing } = useTheme();
  return (
    <IconButton
      icon={isWishlisted ? 'heartFilled' : 'heart'}
      color={isWishlisted ? 'wishlisted' : 'onPhoto'}
      label={`Wishlist, ${title}`}
      selected={isWishlisted}
      onPress={onPress}
      style={{ position: 'absolute', top: spacing.xs, right: spacing.xs }}
    />
  );
};
