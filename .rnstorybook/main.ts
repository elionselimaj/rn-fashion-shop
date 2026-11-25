import type { StorybookConfig } from '@storybook/react-native';

const main: StorybookConfig = {
  stories: ['../src/design-system/**/*.stories.tsx'],
  deviceAddons: [],
};

export default main;
