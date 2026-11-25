import styled from 'styled-components/native';
import { Skeleton } from '@design-system/Skeleton';

export const ProductSkeleton = () => (
  <Container accessible accessibilityLabel="Loading product">
    <Skeleton aspectRatio={1} />
    <Content>
      <Skeleton width="20%" height={14} />
      <Skeleton width="70%" height={26} />
      <Skeleton width="30%" height={26} />
      <Skeleton height={72} />
    </Content>
  </Container>
);

const Container = styled.View``;

const Content = styled.View`
  padding: ${({ theme }) => theme.spacing.md}px;
  gap: ${({ theme }) => theme.spacing.md}px;
`;
