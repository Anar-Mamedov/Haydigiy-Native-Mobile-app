import { Pressable } from 'react-native';
import { XStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { Clapperboard, Grid } from '@/components/ui/icons';
import type { InstagramFeedFilter } from '@/services/customer-satisfaction.service';

const FILTERS: { key: InstagramFeedFilter; label: string; Icon: typeof Grid }[] = [
  { Icon: Grid, key: 'all', label: 'Gönderiler' },
  { Icon: Clapperboard, key: 'reels', label: 'Reels' },
];

type InstagramFilterTabsProps = {
  value: InstagramFeedFilter;
  onChange: (filter: InstagramFeedFilter) => void;
};

/** Instagram profilindeki gibi "Gönderiler" / "Reels" alt sekmeleri; seçili sekmenin üstünde koyu çizgi. */
export function InstagramFilterTabs({ value, onChange }: InstagramFilterTabsProps) {
  return (
    <XStack borderTopColor="$borderColor" borderTopWidth={1} justifyContent="center" testID="instagram-filter-tabs">
      {FILTERS.map(({ key, label, Icon }) => {
        const selected = key === value;
        return (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            key={key}
            onPress={() => onChange(key)}
            style={{ flex: 1 }}
          >
            <XStack
              alignItems="center"
              borderTopColor={selected ? '$color' : 'transparent'}
              borderTopWidth={1}
              gap={6}
              justifyContent="center"
              marginTop={-1}
              minHeight={44}
            >
              <Icon color={selected ? '$color' : '$color10'} size={14} />
              <Paragraph color={selected ? '$color' : '$color10'} fontSize={12} fontWeight="700" letterSpacing={1} textTransform="uppercase">
                {label}
              </Paragraph>
            </XStack>
          </Pressable>
        );
      })}
    </XStack>
  );
}
