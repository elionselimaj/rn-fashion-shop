import { Image } from 'expo-image';
import type { FC } from 'react';
import {
  GestureDetector,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import styled from 'styled-components/native';

type ZoomableImageProps = {
  uri: string;
  label: string;
  size: number;
  /** So the pager can let go of sideways drags while an image is zoomed. */
  onZoomChange: (isZoomed: boolean) => void;
};

const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
// a pinch that ends this close to 1 meant to close the zoom
const SNAP_SCALE = 1.1;

const clamp = (value: number, limit: number) => {
  'worklet';
  return Math.min(limit, Math.max(-limit, value));
};

export const ZoomableImage: FC<ZoomableImageProps> = ({
  uri,
  label,
  size,
  onZoomChange,
}) => {
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const startScale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const isZoomed = useSharedValue(false);

  useAnimatedReaction(
    () => scale.get() > 1.01,
    (zoomed, previous) => {
      if (zoomed === (previous ?? false)) return;
      isZoomed.set(zoomed);
      scheduleOnRN(onZoomChange, zoomed);
    },
  );

  // how far the image may move before its edge would show
  const limitFor = (value: number) => {
    'worklet';
    return (size * (value - 1)) / 2;
  };

  /** Zooms so that the point under the fingers stays under them. */
  const zoomAround = (next: number, focalX: number, focalY: number) => {
    'worklet';
    const ratio = next / startScale.get();
    const fx = focalX - size / 2;
    const fy = focalY - size / 2;
    const limit = limitFor(next);
    return {
      x: clamp(fx - (fx - startX.get()) * ratio, limit),
      y: clamp(fy - (fy - startY.get()) * ratio, limit),
    };
  };

  const saveStart = () => {
    'worklet';
    startScale.set(scale.get());
    startX.set(x.get());
    startY.set(y.get());
  };

  const reset = () => {
    'worklet';
    scale.set(withTiming(1));
    x.set(withTiming(0));
    y.set(withTiming(0));
  };

  const pinch = usePinchGesture({
    onActivate: () => {
      saveStart();
    },
    onUpdate: event => {
      const next = Math.min(
        MAX_SCALE,
        Math.max(1, startScale.get() * event.scale),
      );
      const position = zoomAround(next, event.focalX, event.focalY);
      scale.set(next);
      x.set(position.x);
      y.set(position.y);
    },
    onDeactivate: () => {
      if (scale.get() < SNAP_SCALE) reset();
    },
  });

  const pan = usePanGesture({
    enabled: isZoomed,
    maxPointers: 1,
    onUpdate: ({ changeX, changeY }) => {
      const limit = limitFor(scale.get());
      x.set(clamp(x.get() + changeX, limit));
      y.set(clamp(y.get() + changeY, limit));
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: event => {
      if (isZoomed.get()) {
        reset();
        return;
      }
      saveStart();
      const position = zoomAround(DOUBLE_TAP_SCALE, event.x, event.y);
      scale.set(withTiming(DOUBLE_TAP_SCALE));
      x.set(withTiming(position.x));
      y.set(withTiming(position.y));
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { scale: scale.get() },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      {/* the gestures sit on the frame: its points do not move with the zoom */}
      <Frame
        $size={size}
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
      >
        <Animated.View style={imageStyle}>
          <Image
            source={uri}
            contentFit="contain"
            transition={150}
            style={{ width: size, height: size }}
          />
        </Animated.View>
      </Frame>
    </GestureDetector>
  );
};

const Frame = styled.View<{ $size: number }>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  overflow: hidden;
`;
