import { Pressable } from 'react-native';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { MIN_TOUCH_TARGET } from '@/components/ui/icon-button';
import { X } from '@/components/ui/icons';
import type { SelectedFilterChip } from '../../utils/filter-sections';
import type { ListingFilterValues } from '../../utils/listing-filter-values';

interface SelectedFilterChipsProps {
  chips: SelectedFilterChip[];
  onRemove: (changed: ListingFilterValues) => void;
}

const CHIP_HEIGHT = 32;

/** Taslaktaki seçimlerin özeti; çipe dokunmak seçimi taslaktan çıkarır. Seçim yoksa çizilmez. */
export function SelectedFilterChips({ chips, onRemove }: SelectedFilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <YStack backgroundColor="$background" marginBottom={8} paddingBottom={8} paddingHorizontal={16} paddingTop={16}>
      <Paragraph color="$color" fontSize={14} fontWeight="600">
        Seçilen Filtreler{' '}
        <Paragraph color="$color10" fontSize={13} fontWeight="500">
          {chips.length}
        </Paragraph>
      </Paragraph>

      <XStack columnGap={8} flexWrap="wrap">
        {chips.map((chip) => (
          // Görünen çip 32dp kalır; dokunma alanını 48dp'lik kutu taşır.
          <Pressable
            accessibilityLabel={`${chip.label} filtresini kaldır`}
            accessibilityRole="button"
            key={chip.key}
            onPress={() => onRemove(chip.removed)}
            style={({ pressed }) => ({
              justifyContent: 'center',
              maxWidth: '100%',
              minHeight: MIN_TOUCH_TARGET,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <XStack
              alignItems="center"
              backgroundColor="$brandTint"
              borderColor="$brandTintBorder"
              borderRadius={CHIP_HEIGHT / 2}
              borderWidth={1}
              gap={6}
              minHeight={CHIP_HEIGHT}
              paddingLeft={12}
              paddingRight={8}
            >
              <Paragraph color="$color" flexShrink={1} fontSize={13} fontWeight="500" numberOfLines={1}>
                {chip.label}
              </Paragraph>
              <X color="$brand" size={14} />
            </XStack>
          </Pressable>
        ))}
      </XStack>
    </YStack>
  );
}
