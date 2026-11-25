import { requireOptionalNativeModule } from 'expo';

export type Composition = 'wishlistAdded';

export type Capabilities = {
  hasAmplitudeControl: boolean;
  supportsPrimitives: boolean;
};

type RichHapticsModule = {
  getCapabilities: () => Capabilities;
  /** Whether the effect was played. */
  playComposition: (name: Composition) => boolean;
};

// Optional: an older development build may not contain the module yet.
const RichHaptics =
  requireOptionalNativeModule<RichHapticsModule>('RichHaptics');

export const getCapabilities = (): Capabilities =>
  RichHaptics?.getCapabilities() ?? {
    hasAmplitudeControl: false,
    supportsPrimitives: false,
  };

export const playComposition = (name: Composition) =>
  RichHaptics?.playComposition(name) ?? false;
