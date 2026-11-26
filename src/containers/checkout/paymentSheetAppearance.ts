import type { PaymentSheet } from '@stripe/stripe-react-native';
import { Platform } from 'react-native';
import type { Theme } from '@theme/theme';

// Stripe on Android takes only [a-z0-9] resource names, and Expo names the
// Jost file jost_400regular, so Android keeps the system font.
const FONT = Platform.OS === 'ios' ? { family: 'Jost-Regular' } : undefined;

/** The Payment Sheet in the look of the app. */
export const paymentSheetAppearance = ({
  colors,
  radii,
}: Theme): PaymentSheet.AppearanceParams => ({
  font: FONT,
  colors: {
    primary: colors.primary,
    background: colors.background,
    componentBackground: colors.surface,
    componentBorder: colors.line,
    componentDivider: colors.line,
    primaryText: colors.text,
    secondaryText: colors.muted,
    componentText: colors.text,
    placeholderText: colors.muted,
    icon: colors.text,
    error: colors.accent,
  },
  shapes: { borderRadius: radii.md },
  primaryButton: {
    colors: {
      background: colors.primary,
      text: colors.onPrimary,
      border: colors.primary,
    },
    shapes: { borderRadius: 28, height: 56 },
  },
});
