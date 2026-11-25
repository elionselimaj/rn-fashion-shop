import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// A haptic is a nicety: a device that cannot play one must not raise an error.
const play = (effect: Promise<void>) => {
  effect.catch(() => undefined);
};

const android = (type: Haptics.AndroidHaptics) =>
  play(Haptics.performAndroidHapticsAsync(type));

// Android gets its system effects, which follow the user's touch feedback
// setting; the generic calls are only simulated with the vibrator there.
const haptics = {
  /** The choice moved, as between the chips of a filter. */
  select: () =>
    Platform.OS === 'android'
      ? android(Haptics.AndroidHaptics.Segment_Tick)
      : play(Haptics.selectionAsync()),
};

export const useHaptics = () => haptics;
