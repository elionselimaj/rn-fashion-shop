import type { FC } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from 'styled-components/native';
import { Icon } from '@design-system/Icon';
import { PressableFeedback } from '@design-system/PressableFeedback';
import { Text } from '@design-system/Text';
import { useHaptics } from '@hooks/useHaptics';
import { useIsWishlisted, useToggleWishlist } from '@state/wishlist';

type WishlistButtonProps = {
  id: number;
};

export const WishlistButton: FC<WishlistButtonProps> = ({ id }) => {
  const { colors, radii, spacing } = useTheme();
  const isWishlisted = useIsWishlisted(id);
  const toggle = useToggleWishlist();
  const haptics = useHaptics();
  const scale = useSharedValue(1);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const onPress = () => {
    if (!isWishlisted) haptics.confirm();
    scale.set(
      withSequence(
        withTiming(isWishlisted ? 0.8 : 1.4, { duration: 120 }),
        withSpring(1, { damping: 8, stiffness: 220 }),
      ),
    );
    toggle(id);
  };

  return (
    <PressableFeedback
      onPress={onPress}
      accessibilityState={{ selected: isWishlisted }}
      style={{
        minHeight: 56,
        paddingHorizontal: spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: colors.text,
      }}
    >
      <Animated.View style={heartStyle}>
        <Icon
          name={isWishlisted ? 'heartFilled' : 'heart'}
          color={isWishlisted ? 'accent' : 'text'}
        />
      </Animated.View>
      <Text type="bodyMedium">
        {isWishlisted ? 'In your wishlist' : 'Add to wishlist'}
      </Text>
    </PressableFeedback>
  );
};
