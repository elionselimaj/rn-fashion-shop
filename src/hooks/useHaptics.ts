import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { playComposition } from '@modules/rich-haptics';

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

  /** A drag crossed the point where letting go does something. */
  tick: () =>
    Platform.OS === 'android'
      ? android(Haptics.AndroidHaptics.Clock_Tick)
      : play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),

  /** Something was saved. */
  confirm: () => {
    if (Platform.OS !== 'android') {
      play(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
      return;
    }
    // the module refuses when the motor has no primitives
    if (!playComposition('wishlistAdded')) {
      android(Haptics.AndroidHaptics.Confirm);
    }
  },

  success: () =>
    Platform.OS === 'android'
      ? android(Haptics.AndroidHaptics.Confirm)
      : play(
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
        ),

  error: () =>
    Platform.OS === 'android'
      ? android(Haptics.AndroidHaptics.Reject)
      : play(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};

export const useHaptics = () => haptics;
