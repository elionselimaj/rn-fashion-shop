import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';

const createElevation = (level: number): ViewStyle =>
  Platform.select<ViewStyle>({
    android: { elevation: level },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: level / 2 },
      shadowOpacity: 0.12,
      shadowRadius: level * 1.5,
    },
  });

export const elevation = {
  low: createElevation(2),
  medium: createElevation(6),
  high: createElevation(12),
};
