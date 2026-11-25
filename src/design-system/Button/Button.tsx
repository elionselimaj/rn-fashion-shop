import type { FC } from 'react';
import { ActivityIndicator } from 'react-native';
import { useTheme } from 'styled-components/native';
import type { Theme } from '@theme/theme';
import { PressableFeedback } from '../PressableFeedback';
import { Text } from '../Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  isLoading?: boolean;
};

// 44 and 48 are the smallest comfortable targets of iOS and Android; the small
// button gets there with a hit slop.
const HEIGHTS: Record<ButtonSize, number> = { sm: 36, md: 48, lg: 56 };
const SMALL_HIT_SLOP = 6;

type ColorName = keyof Theme['colors'];

const TEXT_COLORS: Record<ButtonVariant, ColorName> = {
  primary: 'onPrimary',
  secondary: 'text',
  ghost: 'text',
};

export const Button: FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  isLoading = false,
}) => {
  const theme = useTheme();
  const { colors, radii, spacing } = theme;
  const inactive = disabled || isLoading;

  return (
    <PressableFeedback
      onPress={onPress}
      disabled={inactive}
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: isLoading }}
      hitSlop={size === 'sm' ? SMALL_HIT_SLOP : undefined}
      style={{
        // a minimum, so a larger system font can grow the button
        minHeight: HEIGHTS[size],
        paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radii.pill,
        borderWidth: variant === 'secondary' ? 1 : 0,
        borderColor: colors.text,
        backgroundColor: variant === 'primary' ? colors.primary : 'transparent',
      }}
    >
      {isLoading ? (
        <ActivityIndicator color={colors[TEXT_COLORS[variant]]} />
      ) : (
        <Text
          type={size === 'sm' ? 'label' : 'bodyMedium'}
          color={TEXT_COLORS[variant]}
          style={{ opacity: disabled ? 0.5 : 1 }}
        >
          {label}
        </Text>
      )}
    </PressableFeedback>
  );
};
