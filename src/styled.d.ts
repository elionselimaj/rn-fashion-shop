import 'styled-components/native';
import type { Theme } from './theme/theme';

declare module 'styled-components/native' {
  // merging is how styled-components learns the app's theme
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends Theme {}
}
