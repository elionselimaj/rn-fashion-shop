import { Platform } from 'react-native';
import type { TextStyle } from 'react-native';

export type Typeface = Required<
  Pick<TextStyle, 'fontFamily' | 'fontWeight' | 'fontSize' | 'lineHeight'>
>;

// iOS finds a font by its PostScript name; Android by the family declared in
// app.json plus a weight, which keeps it from faking bold on a regular file.
const regular = Platform.select({
  android: { fontFamily: 'Jost', fontWeight: '400' },
  default: { fontFamily: 'Jost-Regular', fontWeight: '400' },
} as const);

const medium = Platform.select({
  android: { fontFamily: 'Jost', fontWeight: '500' },
  default: { fontFamily: 'Jost-Medium', fontWeight: '500' },
} as const);

export const typography = {
  display: { ...regular, fontSize: 32, lineHeight: 40 },
  title: { ...regular, fontSize: 22, lineHeight: 30 },
  body: { ...regular, fontSize: 16, lineHeight: 24 },
  bodyMedium: { ...medium, fontSize: 16, lineHeight: 24 },
  label: { ...medium, fontSize: 14, lineHeight: 20 },
  caption: { ...regular, fontSize: 12, lineHeight: 16 },
} satisfies Record<string, Typeface>;

export type TypefaceName = keyof typeof typography;
