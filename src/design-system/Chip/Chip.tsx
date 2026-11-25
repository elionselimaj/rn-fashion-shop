import type { FC } from 'react';
import { useTheme } from 'styled-components/native';
import { PressableFeedback } from '../PressableFeedback';
import { Text } from '../Text';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

export const Chip: FC<ChipProps> = ({ label, selected = false, onPress }) => {
  const { colors, radii, spacing } = useTheme();

  return (
    <PressableFeedback
      onPress={onPress}
      accessibilityState={{ selected }}
      hitSlop={{ top: 6, bottom: 6 }}
      style={{
        minHeight: 36,
        paddingHorizontal: spacing.md,
        justifyContent: 'center',
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.line,
        backgroundColor: selected ? colors.primary : colors.surface,
      }}
    >
      <Text type="label" color={selected ? 'onPrimary' : 'text'}>
        {label}
      </Text>
    </PressableFeedback>
  );
};
