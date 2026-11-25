import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useHaptics } from '../src/hooks/useHaptics';

jest.mock('expo-haptics', () => {
  const actual = jest.requireActual('expo-haptics');
  const resolved = () => jest.fn(() => Promise.resolve());
  return {
    ...actual,
    selectionAsync: resolved(),
    impactAsync: resolved(),
    notificationAsync: resolved(),
    performAndroidHapticsAsync: resolved(),
  };
});

const mockPlayComposition = jest.fn((_name: string) => false);
jest.mock('../modules/rich-haptics', () => ({
  playComposition: (name: string) => mockPlayComposition(name),
}));

const setPlatform = (os: 'ios' | 'android') =>
  jest.replaceProperty(Platform, 'OS', os);

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe('useHaptics', () => {
  it.each([
    ['select', 'segment-tick'],
    ['tick', 'clock-tick'],
    ['confirm', 'confirm'],
    ['success', 'confirm'],
    ['error', 'reject'],
  ] as const)('plays %s as %s on Android', (effect, type) => {
    setPlatform('android');
    useHaptics()[effect]();
    expect(Haptics.performAndroidHapticsAsync).toHaveBeenCalledWith(type);
    expect(Haptics.impactAsync).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).not.toHaveBeenCalled();
    expect(Haptics.notificationAsync).not.toHaveBeenCalled();
  });

  it('prefers the native composition when the motor supports it', () => {
    setPlatform('android');
    mockPlayComposition.mockReturnValueOnce(true);
    useHaptics().confirm();
    expect(mockPlayComposition).toHaveBeenCalledWith('wishlistAdded');
    expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
  });

  it('never calls the Android effects on iOS', () => {
    setPlatform('ios');
    Object.values(useHaptics()).forEach(effect => effect());
    expect(Haptics.performAndroidHapticsAsync).not.toHaveBeenCalled();
    expect(mockPlayComposition).not.toHaveBeenCalled();
    expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
    expect(Haptics.impactAsync).toHaveBeenCalledTimes(2);
    expect(Haptics.notificationAsync).toHaveBeenCalledTimes(2);
  });

  it('swallows the rejection of a device without haptics', async () => {
    setPlatform('ios');
    jest.mocked(Haptics.selectionAsync).mockRejectedValueOnce(new Error());
    expect(() => useHaptics().select()).not.toThrow();
    await Promise.resolve();
  });
});
