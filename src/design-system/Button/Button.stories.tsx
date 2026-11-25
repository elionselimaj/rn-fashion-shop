import type { Meta, StoryObj } from '@storybook/react-native';
import { Button } from './Button';
import type { ButtonSize, ButtonVariant } from './Button';

const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'ghost'];
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];

const meta: Meta<typeof Button> = {
  component: Button,
  args: { label: 'Buy now', onPress: () => {} },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: args => (
    <>
      {VARIANTS.map(variant => (
        <Button key={variant} {...args} variant={variant} label={variant} />
      ))}
    </>
  ),
};

export const Sizes: Story = {
  render: args => (
    <>
      {SIZES.map(size => (
        <Button key={size} {...args} size={size} label={size} />
      ))}
    </>
  ),
};

export const Disabled: Story = {
  render: args => (
    <>
      {VARIANTS.map(variant => (
        <Button key={variant} {...args} variant={variant} disabled />
      ))}
    </>
  ),
};

export const Loading: Story = {
  render: args => (
    <>
      {VARIANTS.map(variant => (
        <Button key={variant} {...args} variant={variant} isLoading />
      ))}
    </>
  ),
};
