import { ScrollView } from 'react-native';
import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { AppSwitch } from '@/components/ui/app-switch';
import { X } from '@/components/ui/icons';
import { ScreenHeader } from '@/components/ui/screen-header';
import { getSelectedFilterChips, type FilterSection, type FilterSectionKey } from '../../utils/filter-sections';
import type { ListingFilterValues } from '../../utils/listing-filter-values';
import type { SpecialProductFilter } from '../../utils/special-product-filters';
import { FilterActionBar } from './filter-action-bar';
import { FILTER_ROW_HEIGHT, FilterSectionRow } from './filter-section-row';
import { SelectedFilterChips } from './selected-filter-chips';

interface FilterSectionListProps {
  canApply: boolean;
  canClear: boolean;
  onApply: () => void;
  onChange: (changed: ListingFilterValues) => void;
  onClear: () => void;
  onOpenSection: (key: FilterSectionKey) => void;
  sections: FilterSection[];
  specialFilters: SpecialProductFilter[];
}

/** Filtrele penceresinin kökü: seçilen filtreler, bölüm satırları ve Kombin / Fırsat anahtarları. */
export function FilterSectionList({
  canApply,
  canClear,
  onApply,
  onChange,
  onClear,
  onOpenSection,
  sections,
  specialFilters,
}: FilterSectionListProps) {
  return (
    <>
      {/* Web kararı: X taslağı atmaz, Onayla gibi uygulayıp kapatır. */}
      <ScreenHeader BackIcon={X} backAccessibilityLabel="Filtreyi kapat" onBack={onApply} title="Filtrele" />

      <YStack backgroundColor="$color3" flex={1}>
        <ScrollView alwaysBounceVertical={false} bounces={false} overScrollMode="never">
          <SelectedFilterChips chips={getSelectedFilterChips(sections, specialFilters)} onRemove={onChange} />

          {sections.map((section) => (
            <FilterSectionRow
              key={section.key}
              onPress={() => onOpenSection(section.key)}
              selectedCount={section.selectedCount}
              title={section.title}
            />
          ))}

          {specialFilters.map((filter) => (
            <XStack
              alignItems="center"
              backgroundColor="$background"
              borderBottomColor="$borderColor"
              borderBottomWidth={1}
              gap={12}
              key={filter.key}
              minHeight={FILTER_ROW_HEIGHT}
              paddingHorizontal={16}
            >
              <Paragraph color="$color" flex={1} fontSize={15}>
                {filter.label}
              </Paragraph>
              <AppSwitch
                accessibilityLabel={filter.label}
                onValueChange={(isOn) => onChange({ [filter.key]: isOn ? '1' : undefined })}
                value={filter.isActive}
              />
            </XStack>
          ))}

          {sections.length === 0 && specialFilters.length === 0 ? (
            <Paragraph color="$color10" fontSize={14} padding={24} textAlign="center">
              Bu listede kullanılabilir filtre yok
            </Paragraph>
          ) : null}
        </ScrollView>
      </YStack>

      <FilterActionBar canApply={canApply} canClear={canClear} onApply={onApply} onClear={onClear} />
    </>
  );
}
