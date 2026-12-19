import { useState } from 'react';
import type { ProductListingFilters } from '../utils/listing-deep-link-params';
import { countActiveListingFilters, type ListingFilterValues } from '../utils/listing-filter-values';
import type { SpecialProductFilterKey } from '../utils/special-product-filters';

/** Derin bağlantıdaki seçimler ekranın ilk durumudur; sonrası kullanıcının seçimleridir. */
function toInitialValues(initialFilters: ProductListingFilters | undefined): ListingFilterValues {
  return {
    colors: initialFilters?.colors,
    variants: initialFilters?.variants,
    price_range: initialFilters?.priceRange,
    min_price: initialFilters?.minPrice,
    max_price: initialFilters?.maxPrice,
    property_ids: initialFilters?.propertyIds,
    product_categories: initialFilters?.productCategories,
    has_combination_product: initialFilters?.hasCombinationProduct ? '1' : undefined,
    has_opportunity_package: initialFilters?.hasOpportunityPackage ? '1' : undefined,
  };
}

/** Ürün listesinin sıralama ve filtre durumu; ekran yalnızca sunuma odaklansın diye ayrıdır. */
export function useProductListingFilters(initialFilters?: ProductListingFilters) {
  const [sorting, setSorting] = useState(initialFilters?.sorting ?? '');
  const [values, setValues] = useState<ListingFilterValues>(() => toInitialValues(initialFilters));

  /** Filtre panelleri onaylanan taslağı bütün olarak gönderir; verilmeyen alan temizlenir. */
  const applyFilters = (next: ListingFilterValues) => setValues({ ...next });
  const resetFilters = () => setValues({});
  const setVariants = (variants: string | undefined) => setValues((current) => ({ ...current, variants }));
  const toggleSpecialFilter = (key: SpecialProductFilterKey) =>
    setValues((current) => ({ ...current, [key]: current[key] === '1' ? undefined : '1' }));

  return {
    sorting,
    setSorting,
    values,
    activeFiltersCount: countActiveListingFilters(values),
    applyFilters,
    resetFilters,
    setVariants,
    toggleSpecialFilter,
  };
}
