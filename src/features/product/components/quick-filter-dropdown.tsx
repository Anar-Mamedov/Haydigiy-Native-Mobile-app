import { useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import { SearchInput } from '@/components/ui/search-input';
import { useMaxHeightAboveKeyboard } from '@/components/ui/use-max-height-above-keyboard';
import type { ProductAvailableFilters, QuickFilterGroup } from '@/types/product.types';
import { useFilterDraft } from '../hooks/use-filter-draft';
import { getShortcutFilterSection, type FilterSectionKey } from '../utils/filter-sections';
import type { ListingFilterValues } from '../utils/listing-filter-values';
import { FilterActionBar } from './filters/filter-action-bar';
import { FilterSectionOptions } from './filters/filter-section-options';

interface QuickFilterDropdownProps {
  activeFilters: ListingFilterValues;
  availableFilters: ProductAvailableFilters | undefined;
  /** Onaylanan seçimlerin tamamı; verilmeyen alan temizlenir. */
  onApply: (filters: ListingFilterValues) => void;
  onClose: () => void;
  quickFilterGroups: QuickFilterGroup[];
  section: FilterSectionKey | null;
  /** Panelin açılacağı dikey konum: filtre çubuğunun yüksekliği. */
  topOffset: number;
}

/** Uzun listeler ekranı kaplamasın; altındaki ürünler ve şerit görünür kalsın. */
const OPTIONS_MAX_HEIGHT = 376;

/**
 * Filtre çubuğundaki kısayolun açtığı liste. Seçimler taslaktır: Onayla uygular, Temizle yalnız bu
 * bölümü temizleyip hemen uygular, dışarı dokunmak taslağı atar. Bir listeden diğerine geçerken
 * taslak korunur; renk ve beden birlikte onaylanabilir (web ile aynı).
 */
export function QuickFilterDropdown({
  activeFilters,
  availableFilters,
  onApply,
  onClose,
  quickFilterGroups,
  section: sectionKey,
  topOffset,
}: QuickFilterDropdownProps) {
  const draft = useFilterDraft(activeFilters);
  const [searchTerm, setSearchTerm] = useState('');
  const { maxHeight, onLayout, ref: panelRef } = useMaxHeightAboveKeyboard();

  // Prop değişince state render sırasında sıfırlanır (React "You Might Not Need an Effect").
  const [previousKey, setPreviousKey] = useState(sectionKey);
  if (sectionKey !== previousKey) {
    setPreviousKey(sectionKey);
    setSearchTerm('');
    if (sectionKey === null) draft.discardChanges();
  }

  const section = sectionKey
    ? getShortcutFilterSection(sectionKey, availableFilters, quickFilterGroups, draft.values)
    : null;
  if (!section) return null;

  const applyAndClose = (filters: ListingFilterValues) => {
    onApply(filters);
    onClose();
  };

  return (
    <>
      {/* Liste görünür kalsın diye arka plan karartılmaz. */}
      <Pressable
        accessibilityLabel="Filtre listesini kapat"
        accessibilityRole="button"
        onPress={onClose}
        style={{
          bottom: 0,
          left: 0,
          position: 'absolute',
          right: 0,
          top: topOffset,
          zIndex: 40,
        }}
      />

      <YStack
        backgroundColor="$background"
        borderBottomColor="$borderColor"
        borderBottomWidth={1}
        boxShadow="0 4px 14px rgba(0,0,0,0.16)"
        left={0}
        maxHeight={maxHeight}
        onLayout={onLayout}
        position="absolute"
        ref={panelRef}
        right={0}
        testID="quick-filter-panel"
        top={topOffset}
        zIndex={50}
      >
        {section.kind === 'category' ? (
          <Paragraph color="$brand" fontSize={15} paddingHorizontal={16} paddingTop={16}>
            Tüm kategoriler
          </Paragraph>
        ) : (
          <YStack borderBottomColor="$borderColor" borderBottomWidth={1} padding={16}>
            <SearchInput onChangeText={setSearchTerm} placeholder={section.searchLabel} value={searchTerm} />
          </YStack>
        )}

        <ScrollView
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: OPTIONS_MAX_HEIGHT }}
        >
          <FilterSectionOptions
            layout="cell"
            onChange={draft.updateDraft}
            searchTerm={searchTerm}
            section={section}
          />
        </ScrollView>

        <FilterActionBar
          canApply={draft.hasPendingChanges}
          canClear={section.selectedCount > 0}
          onApply={() => applyAndClose(draft.values)}
          onClear={() => applyAndClose({ ...draft.values, ...section.cleared })}
        />
      </YStack>
    </>
  );
}
