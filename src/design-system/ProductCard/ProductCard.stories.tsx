import type { Meta, StoryObj } from '@storybook/react-native';
import { ProductCard, ProductCardSkeleton } from './ProductCard';

const meta: Meta<typeof ProductCard> = {
  component: ProductCard,
  args: {
    title: 'White backpack',
    category: 'Bags',
    price: '$39.99',
    image:
      'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp',
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongTitle: Story = {
  args: { title: 'A backpack with a title too long for a single line' },
};

export const WithoutPhoto: Story = { args: { image: undefined } };

export const Loading: Story = { render: () => <ProductCardSkeleton /> };
