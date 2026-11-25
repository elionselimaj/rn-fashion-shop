const { withStorybook } = require('@storybook/react-native/withStorybook');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// With STORYBOOK_ENABLED=true the entry point becomes .rnstorybook/index.tsx.
// Without it the app has no Storybook code in its bundle.
module.exports = withStorybook(config, {
  enabled: process.env.STORYBOOK_ENABLED === 'true',
  liteMode: true,
});
