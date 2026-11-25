import { Platform } from 'react-native';

const ANDROID_12 = 31;

/** Android blurs efficiently only from 12 on; below, we use a solid tint. */
export const SUPPORTS_BLUR =
  Platform.OS === 'ios' || Number(Platform.Version) >= ANDROID_12;
