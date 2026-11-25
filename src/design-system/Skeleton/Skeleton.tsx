import { useEffect } from 'react';
import type { FC } from 'react';
import type { DimensionValue } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from 'styled-components/native';
import type { Theme } from '@theme/theme';

type SkeletonProps = {
  width?: DimensionValue;
  height?: number;
  aspectRatio?: number;
  radius?: keyof Theme['radii'];
};

export const Skeleton: FC<SkeletonProps> = ({
  width = '100%',
  height,
  aspectRatio,
  radius = 'sm',
}) => {
  const { colors, radii } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.4, { duration: 800 }), -1, true));
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          aspectRatio,
          borderRadius: radii[radius],
          backgroundColor: colors.line,
        },
        pulse,
      ]}
    />
  );
};
