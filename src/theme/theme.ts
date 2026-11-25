import { elevation } from './elevation';
import { typography } from './typography';

const lightColors = {
  background: '#FAF8F4',
  surface: '#FFFFFF',
  // the photos are cut-outs of dark products: their panel stays light
  photo: '#F1EDE6',
  onPhoto: '#141311',
  wishlisted: '#9A3B3B',
  text: '#141311',
  muted: '#6B665E',
  line: '#E3DDD3',
  primary: '#141311',
  onPrimary: '#FAF8F4',
  accent: '#9A3B3B',
  onAccent: '#FFFFFF',
  ripple: 'rgba(20, 19, 17, 0.12)',
};

type Colors = typeof lightColors;

const darkColors: Colors = {
  background: '#141311',
  surface: '#1E1C19',
  photo: '#E6E1D8',
  onPhoto: '#141311',
  wishlisted: '#9A3B3B',
  text: '#FAF8F4',
  muted: '#A8A197',
  line: '#35312B',
  primary: '#FAF8F4',
  onPrimary: '#141311',
  accent: '#E08A8A',
  onAccent: '#141311',
  ripple: 'rgba(250, 248, 244, 0.16)',
};

const tokens = {
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radii: { sm: 4, md: 12, pill: 999 },
  text: typography,
  elevation,
};

export type Theme = typeof tokens & {
  type: 'light' | 'dark';
  colors: Colors;
};

export const lightTheme: Theme = {
  type: 'light',
  colors: lightColors,
  ...tokens,
};

export const darkTheme: Theme = { type: 'dark', colors: darkColors, ...tokens };
