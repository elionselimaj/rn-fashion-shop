import type { Meta, StoryObj } from '@storybook/react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../Button';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  component: Badge,
  args: { count: 3 },
  decorators: [
    Story => (
      <View style={{ alignItems: 'flex-start' }}>
        <Story />
      </View>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Accent: Story = {};

export const Primary: Story = { args: { variant: 'primary' } };

export const Overflow: Story = { args: { count: 120 } };

const CountingBadge = () => {
  const [count, setCount] = useState(1);
  return (
    <View style={{ alignItems: 'flex-start', gap: 16 }}>
      <Badge count={count} />
      <Button size="sm" label="Add one" onPress={() => setCount(count + 1)} />
    </View>
  );
};

export const Changing: Story = { render: () => <CountingBadge /> };
