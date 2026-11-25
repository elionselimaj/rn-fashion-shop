import type { Decorator, Preview } from '@storybook/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import styled, { ThemeProvider } from 'styled-components/native';
import { Text } from '@design-system/Text';
import { darkTheme, lightTheme } from '@theme/theme';

/** Every story shows in both themes, one above the other. */
const withBothThemes: Decorator = Story => (
  <GestureHandlerRootView>
    <Scroll>
      {[lightTheme, darkTheme].map(theme => (
        <ThemeProvider key={theme.type} theme={theme}>
          <Panel>
            <Text type="caption" color="muted">
              {theme.type}
            </Text>
            <Story />
          </Panel>
        </ThemeProvider>
      ))}
    </Scroll>
  </GestureHandlerRootView>
);

const Scroll = styled.ScrollView`
  flex: 1;
`;

const Panel = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.md}px;
  background-color: ${({ theme }) => theme.colors.background};
`;

const preview: Preview = { decorators: [withBothThemes] };

export default preview;
