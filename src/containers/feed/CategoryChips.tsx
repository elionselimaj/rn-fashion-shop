import type { FC } from 'react';
import { ScrollView } from 'react-native';
import { useTheme } from 'styled-components/native';
import { CATEGORIES, CATEGORY_LABELS } from '@constants/catalogue';
import type { CategoryFilter } from '@constants/catalogue';
import { Chip } from '@design-system/Chip';
import { useHaptics } from '@hooks/useHaptics';

const FILTERS: CategoryFilter[] = ['all', ...CATEGORIES];

type CategoryChipsProps = {
  value: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
};

export const CategoryChips: FC<CategoryChipsProps> = ({ value, onChange }) => {
  const { spacing } = useTheme();
  const haptics = useHaptics();

  const select = (filter: CategoryFilter) => {
    if (filter === value) return;
    haptics.select();
    onChange(filter);
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        paddingHorizontal: spacing.md,
        gap: spacing.sm,
        alignItems: 'center',
      }}
    >
      {FILTERS.map(filter => (
        <Chip
          key={filter}
          label={CATEGORY_LABELS[filter]}
          selected={filter === value}
          onPress={() => select(filter)}
        />
      ))}
    </ScrollView>
  );
};
