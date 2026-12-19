import { useState } from 'react';
import Animated, { Easing, SlideInLeft, SlideInRight } from 'react-native-reanimated';
import { FullScreenModal } from '@/components/ui/full-screen-modal';
import type { ProductAvailableFilters } from '@/types/product.types';
import { useFilterDraft } from '../../hooks/use-filter-draft';
import { getFilterSections, type FilterSectionKey } from '../../utils/filter-sections';
import { hasAnyListingFilter, type ListingFilterValues } from '../../utils/listing-filter-values';
import { getSpecialProductFilters } from '../../utils/special-product-filters';
import { FilterSectionList } from './filter-section-list';
import { FilterSectionPanel } from './filter-section-panel';

interface FilterModalProps {
  activeFilters: ListingFilterValues;
  availableFilters: ProductAvailableFilters | undefined;
  /** Onaylanan seçimlerin tamamı; verilmeyen alan temizlenir. */
  onApply: (filters: ListingFilterValues) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

const SCREEN_TRANSITION_MS = 250;
const SCREEN_TRANSITION_EASING = Easing.bezier(0.32, 0.72, 0, 1);
const ENTER_SECTION = SlideInRight.duration(SCREEN_TRANSITION_MS).easing(SCREEN_TRANSITION_EASING);
const RETURN_TO_LIST = SlideInLeft.duration(SCREEN_TRANSITION_MS).easing(SCREEN_TRANSITION_EASING);

/**
 * Tam ekran "Filtrele" penceresi. Kök listeden bölümlerin iç ekranlarına girilir; seçimler taslaktır
 * ve Onayla ya da kapatma (X, kökte Android geri tuşu) ile tek seferde uygulanır, Temizle hemen uygular.
 */
export function FilterModal({ activeFilters, availableFilters, onApply, onOpenChange, open }: FilterModalProps) {
  const draft = useFilterDraft(activeFilters);
  const [openSectionKey, setOpenSectionKey] = useState<FilterSectionKey | null>(null);
  /** Kök liste yalnız iç ekrandan dönülünce kayar; ilk açılışta pencere zaten alttan gelir. */
  const [hasReturned, setHasReturned] = useState(false);

  // Her açılış kök listeden ve uygulanmış seçimlerden başlar; prop değişince state render sırasında
  // sıfırlanır (React "You Might Not Need an Effect").
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      draft.discardChanges();
      setOpenSectionKey(null);
      setHasReturned(false);
    }
  }

  const sections = getFilterSections(availableFilters, draft.values);
  const openSection = sections.find((section) => section.key === openSectionKey) ?? null;

  const handleApply = () => {
    if (draft.hasPendingChanges) onApply(draft.values);
    onOpenChange(false);
  };

  const handleClearAll = () => {
    onApply({});
    onOpenChange(false);
  };

  const handleReturnToList = () => {
    setOpenSectionKey(null);
    setHasReturned(true);
  };

  return (
    <FullScreenModal onRequestClose={openSection ? handleReturnToList : handleApply} open={open} testID="filter-modal">
      {openSection ? (
        <Animated.View entering={ENTER_SECTION} key={openSection.key} style={{ flex: 1 }} testID="filter-modal-section">
          <FilterSectionPanel
            canApply={draft.hasPendingChanges}
            onApply={handleApply}
            onBack={handleReturnToList}
            onChange={draft.updateDraft}
            section={openSection}
          />
        </Animated.View>
      ) : (
        <Animated.View
          entering={hasReturned ? RETURN_TO_LIST : undefined}
          key="list"
          style={{ flex: 1 }}
          testID="filter-modal-list"
        >
          <FilterSectionList
            canApply={draft.hasPendingChanges}
            canClear={draft.hasPendingChanges || hasAnyListingFilter(activeFilters)}
            onApply={handleApply}
            onChange={draft.updateDraft}
            onClear={handleClearAll}
            onOpenSection={setOpenSectionKey}
            sections={sections}
            specialFilters={getSpecialProductFilters(availableFilters, draft.values)}
          />
        </Animated.View>
      )}
    </FullScreenModal>
  );
}
