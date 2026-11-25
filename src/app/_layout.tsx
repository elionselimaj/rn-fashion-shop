import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from 'styled-components/native';
import {
  persistOptions,
  queryClient,
  subscribeToAppFocus,
} from '@api/queryClient';
import { darkTheme, lightTheme } from '@theme/theme';

const RootLayout = () => {
  const theme = useColorScheme() === 'dark' ? darkTheme : lightTheme;

  useEffect(subscribeToAppFocus, []);

  return (
    <GestureHandlerRootView>
      <PersistQueryClientProvider
        client={queryClient}
        persistOptions={persistOptions}
      >
        <ThemeProvider theme={theme}>
          <StatusBar style="auto" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.colors.background },
            }}
          >
            <Stack.Screen
              name="stylist/[id]"
              options={{
                presentation: 'formSheet',
                sheetAllowedDetents: [0.45, 0.9],
                sheetGrabberVisible: true,
                sheetCornerRadius: theme.radii.md,
              }}
            />
          </Stack>
        </ThemeProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
};

export default RootLayout;
