import { BlurView } from 'expo-blur';
import type { ComponentRef, FC, ReactNode, RefObject } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
} from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { WishlistLink } from '@containers/common';
import { Text } from '@design-system/Text';
import { SUPPORTS_BLUR } from '@utils/blur';

const TITLE_EXPANDED = 72;
const TITLE_COLLAPSED = 44;
const CHIPS_HEIGHT = 56;
const COLLAPSE_DISTANCE = TITLE_EXPANDED - TITLE_COLLAPSED;
const COLLAPSED_TITLE_SCALE = 0.65;
// how much of the background still covers the blur once collapsed
const TINT_OVER_BLUR = 0.6;

/** The room the list leaves at its top for the open header. */
export const useFeedHeaderHeight = () =>
  useSafeAreaInsets().top + TITLE_EXPANDED + CHIPS_HEIGHT;

type FeedHeaderProps = {
  scrollY: SharedValue<number>;
  blurTarget: RefObject<ComponentRef<typeof View> | null>;
  children: ReactNode;
};

// Collapses by moving up, never by changing its height: a transform needs no
// layout pass, so it keeps up with the finger.
export const FeedHeader: FC<FeedHeaderProps> = ({
  scrollY,
  blurTarget,
  children,
}) => {
  const height = useFeedHeaderHeight();
  const { type } = useTheme();

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.get(),
          [0, COLLAPSE_DISTANCE],
          [0, -COLLAPSE_DISTANCE],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          scrollY.get(),
          [0, COLLAPSE_DISTANCE],
          [1, COLLAPSED_TITLE_SCALE],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  // the title row gets lower as it collapses: this keeps the heart centred
  const wishlistStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.get(),
          [0, COLLAPSE_DISTANCE],
          [0, COLLAPSE_DISTANCE / 2],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  // Fading the blur itself would turn it off on iOS, so the tint above it
  // fades instead.
  const tintStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.get(),
      [0, COLLAPSE_DISTANCE],
      [1, SUPPORTS_BLUR ? TINT_OVER_BLUR : 1],
      Extrapolation.CLAMP,
    ),
  }));

  const lineStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.get(),
      [0, COLLAPSE_DISTANCE],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <Container style={[{ height }, containerStyle]}>
      {SUPPORTS_BLUR && (
        <BlurView
          style={StyleSheet.absoluteFill}
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={60}
          tint={type}
        />
      )}
      <Tint style={[StyleSheet.absoluteFill, tintStyle]} />
      <WishlistSlot style={wishlistStyle}>
        <WishlistLink />
      </WishlistSlot>
      <TitleRow style={titleStyle}>
        <Text type="display" accessibilityRole="header" numberOfLines={1}>
          Fashion Shop
        </Text>
      </TitleRow>
      <Chips>{children}</Chips>
      <Line style={lineStyle} />
    </Container>
  );
};

const Container = styled(Animated.View)`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  justify-content: flex-end;
`;

const Tint = styled(Animated.View)`
  background-color: ${({ theme }) => theme.colors.background};
`;

// margins, not padding: the padding would shrink with the scaled title
const TitleRow = styled(Animated.View)`
  margin: 0 ${({ theme }) => theme.spacing.md}px
    ${({ theme }) => theme.spacing.xs}px;
  transform-origin: left bottom;
`;

const WishlistSlot = styled(Animated.View)`
  position: absolute;
  right: ${({ theme }) => theme.spacing.sm}px;
  bottom: ${CHIPS_HEIGHT + (TITLE_EXPANDED - 48) / 2}px;
`;

const Chips = styled.View`
  height: ${CHIPS_HEIGHT}px;
`;

const Line = styled(Animated.View)`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: ${StyleSheet.hairlineWidth}px;
  background-color: ${({ theme }) => theme.colors.line};
`;
