import type { SpecialFilterValues } from './special-product-filters';

/** Virgülle ayrılmış kimlik listesi taşıyan filtre alanları. */
export type IdListFilterField = 'colors' | 'variants' | 'property_ids' | 'product_categories';

/**
 * Liste ekranındaki filtre seçimleri, API alan adlarıyla. Filtrele penceresi, kısayol
 * listeleri ve filtre çubuğu aynı nesneyi okur.
 */
export type ListingFilterValues = SpecialFilterValues &
  Partial<Record<IdListFilterField, string>> & {
    price_range?: string;
    min_price?: string;
    max_price?: string;
  };

const ID_LIST_FIELDS: readonly IdListFilterField[] = ['colors', 'variants', 'property_ids', 'product_categories'];

const PRICE_LIMIT_FIELDS = ['min_price', 'max_price'] as const;

const SINGLE_VALUE_FIELDS = [
  'price_range',
  ...PRICE_LIMIT_FIELDS,
  'has_combination_product',
  'has_opportunity_package',
] as const satisfies readonly (keyof ListingFilterValues)[];

export function parseIdList(value: string | undefined): number[] {
  return value
    ? value
        .split(',')
        .map((id) => Number.parseInt(id, 10))
        .filter(Boolean)
    : [];
}

/** Boş liste `undefined` olur: API'ye boş parametre gitmez. */
export function stringifyIdList(ids: number[]): string | undefined {
  return ids.length > 0 ? ids.join(',') : undefined;
}

export function toggleId(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}

export function countIds(value: string | undefined): number {
  return value ? value.split(',').length : 0;
}

/** "Filtrele" çipinin rozeti: seçili değer sayısı (fiyat aralığı ve özel filtreler birer sayılır). */
export function countActiveListingFilters(values: ListingFilterValues): number {
  return (
    ID_LIST_FIELDS.reduce((total, field) => total + countIds(values[field]), 0) +
    (values.price_range ? 1 : 0) +
    (values.has_combination_product ? 1 : 0) +
    (values.has_opportunity_package ? 1 : 0)
  );
}

export function hasAnyListingFilter(values: ListingFilterValues): boolean {
  return [...ID_LIST_FIELDS, ...SINGLE_VALUE_FIELDS].some((field) => Boolean(values[field]));
}

const toComparableIdList = (value: string | undefined) => (value ? value.split(',').sort().join(',') : '');

/**
 * Aynı ürünleri getiren seçimler eşittir: kimliklerin seçilme sırası ve boş alanlar fark sayılmaz. Fiyatın sırası da
 * (`price_range`) sınırları varken sayılmaz; liste kısalınca aynı aralık başka bir sıra alır.
 */
export function areListingFiltersEqual(first: ListingFilterValues, second: ListingFilterValues): boolean {
  const hasPriceLimits = [first, second].every((values) => PRICE_LIMIT_FIELDS.some((field) => Boolean(values[field])));

  return (
    ID_LIST_FIELDS.every((field) => toComparableIdList(first[field]) === toComparableIdList(second[field])) &&
    SINGLE_VALUE_FIELDS.filter((field) => field !== 'price_range' || !hasPriceLimits).every(
      (field) => (first[field] ?? '') === (second[field] ?? ''),
    )
  );
}
