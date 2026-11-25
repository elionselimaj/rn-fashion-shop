import { useEffect } from 'react';
import type { FC, ReactNode } from 'react';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import styled from 'styled-components/native';
import { Icon } from '@design-system/Icon';
import { useHaptics } from '@hooks/useHaptics';

type SwipeToWishlistProps = {
  id: number;
  isWishlisted: boolean;
  onToggle: () => void;
  children: ReactNode;
};

const THRESHOLD = 96;
// past the threshold the card follows the finger at this share of its speed
const RESISTANCE = 0.25;
const HEART_SIZE = 36;
const SPRING = { damping: 18, stiffness: 220 };

/**
 * Drag the card to the left and let go past the threshold to save it. The drag
 * lives in shared values on the UI thread; JS hears only about the crossing
 * (for the haptic) and the final toggle.
 */
export const SwipeToWishlist: FC<SwipeToWishlistProps> = ({
  id,
  isWishlisted,
  onToggle,
  children,
}) => {
  const { tick } = useHaptics();
  const translateX = useSharedValue(0);
  const fill = useSharedValue(0);
  const isPast = useSharedValue(false);

  // FlashList reuses this component for another product
  useEffect(() => {
    translateX.set(0);
  }, [id, translateX]);

  const pan = usePanGesture({
    // sideways starts the drag; up or down leaves the touch to the list
    activeOffsetX: -12,
    failOffsetX: 12,
    failOffsetY: [-12, 12],
    onActivate: () => {
      isPast.set(false);
      fill.set(isWishlisted ? 1 : 0);
    },
    onUpdate: ({ translationX }) => {
      const drag = Math.max(0, -translationX);
      const overshoot = Math.max(0, drag - THRESHOLD);
      translateX.set(-(Math.min(drag, THRESHOLD) + overshoot * RESISTANCE));

      const progress = Math.min(1, drag / THRESHOLD);
      fill.set(isWishlisted ? 1 - progress : progress);

      const crossed = drag >= THRESHOLD;
      if (crossed !== isPast.get()) {
        isPast.set(crossed);
        scheduleOnRN(tick);
      }
    },
    onDeactivate: ({ canceled }) => {
      const commits = isPast.get() && !canceled;
      // the heart settles on its new state while the card springs back
      fill.set(withTiming(commits !== isWishlisted ? 1 : 0));
      translateX.set(withSpring(0, SPRING));
      if (commits) scheduleOnRN(onToggle);
    },
  });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  const heartStyle = useAnimatedStyle(() => {
    const progress = Math.min(1, -translateX.get() / THRESHOLD);
    return {
      opacity: Math.max(0, progress),
      transform: [{ scale: 0.6 + 0.4 * Math.max(0, progress) }],
    };
  });

  // a window over the filled heart, opening from the bottom
  const fillStyle = useAnimatedStyle(() => ({
    height: fill.get() * HEART_SIZE,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Container>
        <HeartSlot style={heartStyle} pointerEvents="none">
          <Heart>
            <Icon name="heart" size={HEART_SIZE} color="accent" />
            <Fill style={fillStyle}>
              <FillContent>
                <Icon name="heartFilled" size={HEART_SIZE} color="accent" />
              </FillContent>
            </Fill>
          </Heart>
        </HeartSlot>
        <Animated.View style={cardStyle}>{children}</Animated.View>
      </Container>
    </GestureDetector>
  );
};

const Container = styled.View``;

const HeartSlot = styled(Animated.View)`
  position: absolute;
  top: 0;
  bottom: 0;
  right: ${(THRESHOLD - HEART_SIZE) / 2}px;
  justify-content: center;
`;

const Heart = styled.View`
  width: ${HEART_SIZE}px;
  height: ${HEART_SIZE}px;
`;

const Fill = styled(Animated.View)`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  overflow: hidden;
`;

const FillContent = styled.View`
  position: absolute;
  bottom: 0;
`;
