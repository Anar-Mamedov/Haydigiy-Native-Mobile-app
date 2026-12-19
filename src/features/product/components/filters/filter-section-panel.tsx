import { useState } from 'react';
import { ScrollView } from 'react-native';
import { YStack } from 'tamagui';
import { HeaderTextButton } from '@/components/ui/header-text-button';
import { ChevronLeft } from '@/components/ui/icons';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SearchInput } from '@/components/ui/search-input';
import type { FilterSection } from '../../utils/filter-sections';
import type { ListingFilterValues } from '../../utils/listing-filter-values';
import { FilterActionBar } from './filter-action-bar';
import { FilterSectionOptions } from './filter-section-options';

interface FilterSectionPanelProps {
  canApply: boolean;
  onApply: () => void;
  onBack: () => void;
  onChange: (changed: ListingFilterValues) => void;
  section: FilterSection;
}

/** Bu kadar seçeneğe kadar liste aramasız da göz önünde kalır (web ile aynı eşik). */
const MAX_OPTIONS_WITHOUT_SEARCH = 8;

/** Tek bölümün iç ekranı: geri, başlık, bölüm Temizle'si, uzun listelerde arama ve seçenekler. */
export function FilterSectionPanel({ canApply, onApply, onBack, onChange, section }: FilterSectionPanelProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchable = section.kind === 'checkbox' && section.options.length > MAX_OPTIONS_WITHOUT_SEARCH;

  return (
    <>
      <ScreenHeader
        BackIcon={ChevronLeft}
        backAccessibilityLabel="Filtrelere dön"
        onBack={onBack}
        right={
          section.selectedCount > 0 ? (
            <HeaderTextButton
              accessibilityLabel={`${section.title} seçimlerini temizle`}
              color="$brand"
              label="Temizle"
              onPress={() => onChange(section.cleared)}
            />
          ) : undefined
        }
        title={section.title}
      />

      {isSearchable ? (
        <YStack borderBottomColor="$borderColor" borderBottomWidth={1} paddingHorizontal={16} paddingVertical={12}>
          <SearchInput
            onChangeText={setSearchTerm}
            placeholder={`${section.title} içinde ara`}
            value={searchTerm}
          />
        </YStack>
      ) : null}

      <ScrollView
        alwaysBounceVertical={false}
        bounces={false}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        overScrollMode="never"
        style={{ flex: 1 }}
        testID="filter-section-scroll"
      >
        <FilterSectionOptions layout="row" onChange={onChange} searchTerm={searchTerm} section={section} />
      </ScrollView>

      <FilterActionBar canApply={canApply} onApply={onApply} />
    </>
  );
}
