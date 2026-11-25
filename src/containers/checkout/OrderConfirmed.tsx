import { router } from 'expo-router';
import type { FC } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { Button } from '@design-system/Button';
import { Icon } from '@design-system/Icon';
import { Text } from '@design-system/Text';

export const OrderConfirmed: FC = () => {
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  return (
    <Screen
      style={{
        paddingTop: insets.top + spacing.lg,
        paddingBottom: insets.bottom + spacing.lg,
      }}
    >
      <Content>
        <Icon name="check" size={56} />
        <Text type="display" center accessibilityRole="header">
          Thank you
        </Text>
        <Text color="muted" center>
          Your test order is confirmed. No money was taken.
        </Text>
      </Content>
      <Button
        label="Continue shopping"
        size="lg"
        onPress={() => router.dismissTo('/')}
      />
    </Screen>
  );
};

const Screen = styled.View`
  flex: 1;
  padding: ${({ theme }) => theme.spacing.lg}px;
`;

const Content = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.md}px;
`;
