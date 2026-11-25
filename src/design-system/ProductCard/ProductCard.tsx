import { Image } from 'expo-image';
import { memo } from 'react';
import styled from 'styled-components/native';
import { Skeleton } from '../Skeleton';
import { Text } from '../Text';

type ProductCardProps = {
  title: string;
  category: string;
  price: string;
  image?: string;
};

// Primitive props only, so memo can compare them: a refetch brings new product
// objects with the same content, and must not re-render the cards.
export const ProductCard = memo<ProductCardProps>(
  ({ title, category, price, image }) => (
    <Card>
      <Photo>
        <CardImage
          source={image}
          // a recycled cell must not flash the photo of its last product
          recyclingKey={image}
          contentFit="contain"
          transition={150}
        />
      </Photo>
      <Caption>
        <Text type="caption" color="muted">
          {category}
        </Text>
        <Row>
          <Title type="bodyMedium" numberOfLines={1}>
            {title}
          </Title>
          <Text type="bodyMedium">{price}</Text>
        </Row>
      </Caption>
    </Card>
  ),
);

ProductCard.displayName = 'ProductCard';

export const ProductCardSkeleton = () => (
  <Card>
    <Skeleton aspectRatio={1} radius="md" />
    <Caption>
      <Skeleton width="20%" height={12} />
      <Skeleton width="60%" height={18} />
    </Caption>
  </Card>
);

const Card = styled.View`
  gap: ${({ theme }) => theme.spacing.sm}px;
`;

const Photo = styled.View`
  aspect-ratio: 1;
  overflow: hidden;
  padding: ${({ theme }) => theme.spacing.lg}px;
  border-radius: ${({ theme }) => theme.radii.md}px;
  background-color: ${({ theme }) => theme.colors.photo};
`;

const CardImage = styled(Image)`
  flex: 1;
`;

const Caption = styled.View`
  gap: ${({ theme }) => theme.spacing.xs}px;
`;

const Row = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md}px;
`;

const Title = styled(Text)`
  flex: 1;
`;
