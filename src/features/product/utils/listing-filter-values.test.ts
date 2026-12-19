import {
  areListingFiltersEqual,
  countActiveListingFilters,
  hasAnyListingFilter,
  parseIdList,
  stringifyIdList,
  toggleId,
} from './listing-filter-values';

describe('id lists', () => {
  it('parses, toggles and serialises the comma separated ids', () => {
    expect(parseIdList('1,2')).toEqual([1, 2]);
    expect(parseIdList('siyah')).toEqual([]);
    expect(toggleId([1, 2], 1)).toEqual([2]);
    expect(toggleId([1], 3)).toEqual([1, 3]);
    expect(stringifyIdList([1, 3])).toBe('1,3');
    expect(stringifyIdList([])).toBeUndefined();
  });
});

describe('countActiveListingFilters', () => {
  it('counts every selected value, a price range and each special filter once', () => {
    expect(
      countActiveListingFilters({
        colors: '1,2',
        variants: '10',
        property_ids: '21,22,23',
        product_categories: '100',
        price_range: '1',
        min_price: '0',
        max_price: '100',
        has_combination_product: '1',
        has_opportunity_package: '1',
      }),
    ).toBe(10);
    expect(countActiveListingFilters({})).toBe(0);
  });
});

describe('hasAnyListingFilter', () => {
  it('sees a price limit that arrived without its range, and ignores empty fields', () => {
    expect(hasAnyListingFilter({ min_price: '100' })).toBe(true);
    expect(hasAnyListingFilter({ has_combination_product: '1' })).toBe(true);
    expect(hasAnyListingFilter({ colors: undefined })).toBe(false);
  });
});

describe('areListingFiltersEqual', () => {
  it('ignores the selection order and empty fields', () => {
    expect(areListingFiltersEqual({ variants: '2,1' }, { variants: '1,2', colors: undefined })).toBe(true);
  });

  it('compares a price range by its limits, not by its place in the list', () => {
    const applied = { price_range: '3', min_price: '500', max_price: '1000' };

    expect(areListingFiltersEqual(applied, { ...applied, price_range: '2' })).toBe(true);
    expect(areListingFiltersEqual(applied, { price_range: '3', min_price: '1000', max_price: '2000' })).toBe(false);
  });

  it('sees every field that changes the listing', () => {
    expect(areListingFiltersEqual({ variants: '1' }, { variants: '1,2' })).toBe(false);
    expect(areListingFiltersEqual({ price_range: '1' }, {})).toBe(false);
    expect(areListingFiltersEqual({}, { has_opportunity_package: '1' })).toBe(false);
  });
});
