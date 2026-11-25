import type { FC } from 'react';
import styled from 'styled-components/native';
import { Button } from '@design-system/Button';
import { Text } from '@design-system/Text';

type MessageProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction: () => void;
};

export const Message: FC<MessageProps> = ({
  title,
  description,
  actionLabel = 'Try again',
  onAction,
}) => (
  <Container>
    <FullWidth>
      <Text type="title" center>
        {title}
      </Text>
      <Text color="muted" center>
        {description}
      </Text>
    </FullWidth>
    <Button label={actionLabel} variant="secondary" onPress={onAction} />
  </Container>
);

const Container = styled.View`
  align-items: center;
  padding: ${({ theme }) => theme.spacing.xl}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

// Android measures a custom font a little short when the text is only as wide
// as itself, and drops the last word of a centred title.
const FullWidth = styled.View`
  align-self: stretch;
  gap: ${({ theme }) => theme.spacing.md}px;
`;
