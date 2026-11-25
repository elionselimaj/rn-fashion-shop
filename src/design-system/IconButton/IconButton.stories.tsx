import type { Meta, StoryObj } from '@storybook/react-native';
import { IconButton } from './IconButton';

const meta: Meta<typeof IconButton> = {
  component: IconButton,
  args: { icon: 'heart', label: 'Wishlist', onPress: () => {} },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Raised: Story = { args: { raised: true } };

export const Selected: Story = {
  args: { icon: 'heartFilled', color: 'accent', selected: true },
};
