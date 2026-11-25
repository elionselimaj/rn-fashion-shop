import type { Meta, StoryObj } from '@storybook/react-native';
import { typography } from '@theme/typography';
import type { TypefaceName } from '@theme/typography';
import { Text } from './Text';

const TYPES = Object.keys(typography) as TypefaceName[];

const meta: Meta<typeof Text> = { component: Text };

export default meta;

type Story = StoryObj<typeof meta>;

export const Types: Story = {
  render: () => (
    <>
      {TYPES.map(type => (
        <Text key={type} type={type}>
          {type}
        </Text>
      ))}
    </>
  ),
};

export const Colors: Story = {
  render: () => (
    <>
      <Text color="text">text</Text>
      <Text color="muted">muted</Text>
      <Text color="accent">accent</Text>
    </>
  ),
};
