import type { FC, ReactNode } from 'react';
import { Platform, Pressable } from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from 'styled-components/native';

type PressableFeedbackProps = Omit<
  PressableProps,
  'style' | 'children' | 'android_ripple' | 'onPressIn' | 'onPressOut'
> & {
  children: ReactNode;
  onPressIn?: () => void;
  style?: StyleProp<ViewStyle>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TIMING = { duration: 90 };
// as long as native lists wait: a drag that starts sooner shows no press
const PRESS_DELAY_MS = 100;
const IS_IOS = Platform.OS === 'ios';

/** Each platform's own answer to a touch: a ripple, or a slight shrink. */
export const PressableFeedback: FC<PressableFeedbackProps> = ({
  children,
  onPressIn,
  style,
  ...rest
}) => {
  const theme = useTheme();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 1 - pressed.get() * 0.2,
    transform: [{ scale: 1 - pressed.get() * 0.03 }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      unstable_pressDelay={PRESS_DELAY_MS}
      {...rest}
      android_ripple={{ color: theme.colors.ripple, foreground: true }}
      onPressIn={() => {
        onPressIn?.();
        if (IS_IOS) pressed.set(withTiming(1, TIMING));
      }}
      onPressOut={() => {
        if (IS_IOS) pressed.set(withTiming(0, TIMING));
      }}
      // the ripple is clipped to the corners by overflow
      style={[{ overflow: 'hidden' }, style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
};
