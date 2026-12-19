import { useState } from 'react';
import { areListingFiltersEqual, type ListingFilterValues } from '../utils/listing-filter-values';

/**
 * Açık filtre panelinin taslağı: seçimler Onayla'ya kadar listeye uygulanmaz.
 *
 * Yalnız değişen alanlar tutulur ve uygulanmış seçimlerin üstüne yazılır. Panel açıkken çubuktan
 * başka bir filtre (Kombin / Fırsat Ürünleri) uygulanırsa Onayla onu eski değerle ezmez.
 */
export function useFilterDraft(activeFilters: ListingFilterValues) {
  const [changes, setChanges] = useState<ListingFilterValues>({});
  const values: ListingFilterValues = { ...activeFilters, ...changes };

  return {
    values,
    hasPendingChanges: !areListingFiltersEqual(values, activeFilters),
    updateDraft: (partial: ListingFilterValues) => setChanges((current) => ({ ...current, ...partial })),
    discardChanges: () => setChanges({}),
  };
}
