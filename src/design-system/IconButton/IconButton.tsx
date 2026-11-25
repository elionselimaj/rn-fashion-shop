import type { FC } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from 'styled-components/native';
import type { Theme } from '@theme/theme';
import { Icon } from '../Icon';
import type { IconName } from '../Icon';
import { PressableFeedback } from '../PressableFeedback';

type IconButtonProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: keyof Theme['colors'];
  /** A raised disc, for a button that floats over a photo. */
  raised?: boolean;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

const SIZE = 48;

export const IconButton: FC<IconButtonProps> = ({
  icon,
  label,
  onPress,
  color,
  raised = false,
  selected,
  style,
}) => {
  const { colors, elevation, radii } = useTheme();
  return (
    <PressableFeedback
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        {
          width: SIZE,
          height: SIZE,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: radii.pill,
        },
        raised && [
          // iOS draws no shadow outside a clipped view
          { backgroundColor: colors.surface, overflow: 'visible' },
          elevation.low,
        ],
        style,
      ]}
    >
      <Icon name={icon} color={color} />
    </PressableFeedback>
  );
};
