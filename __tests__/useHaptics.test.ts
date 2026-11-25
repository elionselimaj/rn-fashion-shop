import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useHaptics } from '../src/hooks/useHaptics';

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  performAndroidHapticsAsync: jest.fn(() => Promise.resolve()),
  AndroidHaptics: { Segment_Tick: 'segment-tick' },
}));

const setPlatform = (os: typeof Platform.OS) =>
  jest.replaceProperty(Platform, 'OS', os);

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe('useHaptics', () => {
  it('plays the selection feedback on iOS', () => {
    setPlatform('ios');
    useHaptics().select();
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
  });

  it('plays the system tick on Android', () => {
    setPlatform('android');
    useHaptics().select();
    expect(Haptics.performAndroidHapticsAsync).toHaveBeenCalledWith(
      'segment-tick',
    );
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
  });

  it('swallows the rejection of a device without haptics', async () => {
    setPlatform('ios');
    jest.mocked(Haptics.selectionAsync).mockRejectedValueOnce(new Error());
    expect(() => useHaptics().select()).not.toThrow();
    await Promise.resolve();
  });
});
