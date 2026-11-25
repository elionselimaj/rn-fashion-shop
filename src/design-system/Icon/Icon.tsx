import { Image } from 'expo-image';
import type { FC } from 'react';
import { useTheme } from 'styled-components/native';
import type { Theme } from '@theme/theme';

const SOURCES = {
  back: require('../../../assets/icons/back.png'),
  check: require('../../../assets/icons/check.png'),
  close: require('../../../assets/icons/close.png'),
  heart: require('../../../assets/icons/heart.png'),
  heartFilled: require('../../../assets/icons/heart-filled.png'),
};

export type IconName = keyof typeof SOURCES;

type IconProps = {
  name: IconName;
  size?: number;
  color?: keyof Theme['colors'];
};

/** Always decorative: the control around it carries the label. */
export const Icon: FC<IconProps> = ({ name, size = 24, color = 'text' }) => {
  const { colors } = useTheme();
  return (
    <Image
      source={SOURCES[name]}
      tintColor={colors[color]}
      style={{ width: size, height: size }}
      accessible={false}
    />
  );
};
