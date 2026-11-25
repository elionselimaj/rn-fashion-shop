import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import styled from 'styled-components/native';
import { Text } from '../Text';

type BadgeVariant = 'primary' | 'accent';

type BadgeProps = {
  count: number;
  variant?: BadgeVariant;
};

const MAX = 99;

/** A count that pops when it changes, and hides at zero. */
export const Badge: FC<BadgeProps> = ({ count, variant = 'accent' }) => {
  const scale = useSharedValue(1);
  const previous = useRef(count);

  useEffect(() => {
    if (previous.current === count) return;
    previous.current = count;
    scale.set(
      withSequence(
        withTiming(1.4, { duration: 120 }),
        withSpring(1, { damping: 8, stiffness: 240 }),
      ),
    );
  }, [count, scale]);

  const popStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  if (count === 0) return null;

  return (
    <Pill $variant={variant} style={popStyle}>
      <Text
        type="caption"
        color={variant === 'accent' ? 'onAccent' : 'onPrimary'}
        // the pill has no room to grow in a header
        maxFontSizeMultiplier={1.2}
      >
        {count > MAX ? `${MAX}+` : count}
      </Text>
    </Pill>
  );
};

const Pill = styled(Animated.View)<{ $variant: BadgeVariant }>`
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme, $variant }) =>
    $variant === 'accent' ? theme.colors.accent : theme.colors.primary};
`;
