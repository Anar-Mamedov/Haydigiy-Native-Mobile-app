import { Pressable } from 'react-native';
import { XStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { CountBadge } from '@/components/ui/count-badge';
import { ChevronRight } from '@/components/ui/icons';

interface FilterSectionRowProps {
  onPress: () => void;
  selectedCount: number;
  title: string;
}

export const FILTER_ROW_HEIGHT = 56;
const BADGE_SIZE = 20;
const MAX_BADGE_COUNT = 99;

/** Filtrele penceresinin kök satırı: bölüm adı, seçili sayısı ve iç ekran oku. */
export function FilterSectionRow({ onPress, selectedCount, title }: FilterSectionRowProps) {
  return (
    <Pressable
      accessibilityLabel={`${title} filtresini aç`}
      accessibilityRole="button"
      accessibilityValue={selectedCount > 0 ? { text: `${selectedCount} seçili` } : undefined}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <XStack
        alignItems="center"
        backgroundColor="$background"
        borderBottomColor="$borderColor"
        borderBottomWidth={1}
        gap={12}
        minHeight={FILTER_ROW_HEIGHT}
        paddingHorizontal={16}
      >
        <Paragraph color="$color" flex={1} fontSize={15} numberOfLines={1}>
          {title}
        </Paragraph>
        <CountBadge count={selectedCount} max={MAX_BADGE_COUNT} position="relative" right={0} size={BADGE_SIZE} top={0} />
        <ChevronRight color="$brand" size={20} />
      </XStack>
    </Pressable>
  );
}
