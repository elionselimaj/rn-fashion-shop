import type { FC } from 'react';
import styled from 'styled-components/native';
import { Button } from '@design-system/Button';
import { Text } from '@design-system/Text';

type FeedMessageProps = {
  title: string;
  description: string;
  onRetry: () => void;
};

export const FeedMessage: FC<FeedMessageProps> = ({
  title,
  description,
  onRetry,
}) => (
  <Container>
    <Text type="title" center>
      {title}
    </Text>
    <Text color="muted" center>
      {description}
    </Text>
    <Button label="Try again" variant="secondary" onPress={onRetry} />
  </Container>
);

const Container = styled.View`
  align-items: center;
  padding: ${({ theme }) => theme.spacing.xl}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`;
