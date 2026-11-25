import { LiteUI } from '@storybook/react-native-ui-lite';
import { registerRootComponent } from 'expo';
import { storage } from '@utils/storage';
import { view } from './storybook.requires';

const StorybookUI = view.getStorybookUI({
  CustomUIComponent: LiteUI,
  storage: {
    getItem: async key => storage.getItem(key),
    setItem: async (key, value) => storage.setItem(key, value),
  },
});

registerRootComponent(StorybookUI);
