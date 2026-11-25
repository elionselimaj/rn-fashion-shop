import { router } from 'expo-router';
import type { FC } from 'react';
import { View } from 'react-native';
import { Badge } from '@design-system/Badge';
import { IconButton } from '@design-system/IconButton';
import { useWishlistCount } from '@state/wishlist';

type WishlistLinkProps = {
  raised?: boolean;
};

export const WishlistLink: FC<WishlistLinkProps> = ({ raised }) => {
  const count = useWishlistCount();
  return (
    <View>
      <IconButton
        icon="heart"
        label={`Wishlist, ${count} saved`}
        raised={raised}
        onPress={() => router.push('/wishlist', { dangerouslySingular: true })}
      />
      <View
        pointerEvents="none"
        style={{ position: 'absolute', top: 0, right: 0, elevation: 4 }}
      >
        <Badge count={count} />
      </View>
    </View>
  );
};
