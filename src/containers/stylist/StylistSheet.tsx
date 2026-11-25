import { router, useLocalSearchParams } from 'expo-router';
import type { FC } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styled, { useTheme } from 'styled-components/native';
import { Message } from '@containers/common';
import { IconButton } from '@design-system/IconButton';
import { Skeleton } from '@design-system/Skeleton';
import { Text } from '@design-system/Text';
import { useStylist } from './useStylist';
import { useTypedText } from './useTypedText';

type SuggestionProps = {
  text: string;
};

const Suggestion: FC<SuggestionProps> = ({ text }) => {
  const typed = useTypedText(text);
  // the label is whole from the start of the typing
  return <Text accessibilityLabel={text}>{typed}</Text>;
};

export const StylistSheet: FC = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { spacing } = useTheme();
  const { status, text, retry } = useStylist(Number(id));

  return (
    <Scroll
      contentContainerStyle={{
        padding: spacing.lg,
        paddingBottom: insets.bottom + spacing.lg,
        gap: spacing.md,
      }}
    >
      <Header>
        <Text type="title" accessibilityRole="header">
          Stylist
        </Text>
        <IconButton icon="close" label="Close" onPress={router.back} />
      </Header>
      {status === 'loading' && (
        <>
          <Skeleton width="100%" height={18} />
          <Skeleton width="90%" height={18} />
          <Skeleton width="60%" height={18} />
        </>
      )}
      {status === 'failed' && (
        <Message
          title="The stylist is away"
          description="We could not get a suggestion. Please try again."
          onAction={retry}
        />
      )}
      {(status === 'streaming' || status === 'done') && (
        <>
          <Suggestion text={text} />
          <Text type="caption" color="muted">
            Written by AI. It may be wrong.
          </Text>
        </>
      )}
    </Scroll>
  );
};

const Scroll = styled.ScrollView`
  flex: 1;
`;

const Header = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;
