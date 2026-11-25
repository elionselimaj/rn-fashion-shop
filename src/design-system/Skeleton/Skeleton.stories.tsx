import type { Meta, StoryObj } from '@storybook/react-native';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = { component: Skeleton };

export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = { args: { width: '60%', height: 18 } };

export const Photo: Story = { args: { aspectRatio: 1, radius: 'md' } };

export const Pill: Story = { args: { width: 120, height: 36, radius: 'pill' } };
