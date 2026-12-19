import { Pressable } from 'react-native';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { RadioDot } from '@/components/ui/app-radio-group';
import { FilterCheckbox } from '@/components/ui/filter-checkbox';
import { MIN_TOUCH_TARGET } from '@/components/ui/icon-button';
import type { FilterOption } from '../../utils/filter-sections';

/** `row`: tam genişlik satır; `cell`: kısayol listesindeki iki sütunlu hücre. */
export type FilterOptionLayout = 'row' | 'cell';

interface FilterOptionItemProps {
  layout: FilterOptionLayout;
  onPress: () => void;
  option: FilterOption;
  type: 'checkbox' | 'radio';
}

const CHECKBOX_SIZE = 22;
const SWATCH_SIZE = 24;
const ROW_HEIGHT = 52;

/** Tek filtre seçeneği: seçim kutusu, varsa renk örneği, ad ve varsa ürün adedi. */
export function FilterOptionItem({ layout, onPress, option, type }: FilterOptionItemProps) {
  const isRow = layout === 'row';

  return (
    <Pressable
      accessibilityLabel={option.accessibilityLabel}
      accessibilityRole={type}
      accessibilityState={{ checked: option.isSelected }}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1, width: isRow ? '100%' : '50%' })}
    >
      <XStack
        alignItems="center"
        borderBottomColor="$borderColor"
        borderBottomWidth={isRow ? 1 : 0}
        gap={12}
        minHeight={isRow ? ROW_HEIGHT : MIN_TOUCH_TARGET}
        paddingHorizontal={isRow ? 16 : 0}
        paddingVertical={isRow ? 8 : 0}
      >
        {type === 'radio' ? (
          <RadioDot selected={option.isSelected} />
        ) : (
          <FilterCheckbox checked={option.isSelected} size={CHECKBOX_SIZE} />
        )}
        {option.swatch ? (
          <YStack
            // Renk API'den hex olarak gelir; token karşılığı yoktur.
            backgroundColor={option.swatch as any}
            borderColor="$borderColor"
            borderRadius={SWATCH_SIZE / 2}
            borderWidth={1}
            height={SWATCH_SIZE}
            width={SWATCH_SIZE}
          />
        ) : null}
        <Paragraph
          color={option.isSelected ? '$color' : '$color11'}
          flex={1}
          fontSize={15}
          fontWeight={option.isSelected ? '600' : '400'}
          numberOfLines={2}
        >
          {option.label}
          {option.productCount === undefined ? null : (
            <Paragraph color="$color10" fontSize={13} fontWeight="400">{` (${option.productCount})`}</Paragraph>
          )}
        </Paragraph>
      </XStack>
    </Pressable>
  );
}
