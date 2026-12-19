import { act, renderHook } from '@testing-library/react-native';
import { useProductListingFilters } from './use-product-listing-filters';

describe('useProductListingFilters', () => {
  it('starts from the deep link selections', () => {
    const { result } = renderHook(() =>
      useProductListingFilters({ colors: 'siyah', sorting: '4', hasCombinationProduct: true }),
    );

    expect(result.current.sorting).toBe('4');
    expect(result.current.values).toEqual(
      expect.objectContaining({ colors: 'siyah', has_combination_product: '1', has_opportunity_package: undefined }),
    );
    expect(result.current.activeFiltersCount).toBe(2);
  });

  it('replaces every selection with the applied ones', () => {
    const { result } = renderHook(() => useProductListingFilters({ colors: 'siyah' }));

    act(() => result.current.applyFilters({ property_ids: '5' }));
    expect(result.current.values).toEqual({ property_ids: '5' });
  });

  it('toggles a special filter and clears everything on reset', () => {
    const { result } = renderHook(() => useProductListingFilters());

    act(() => result.current.toggleSpecialFilter('has_opportunity_package'));
    expect(result.current.values.has_opportunity_package).toBe('1');

    act(() => result.current.toggleSpecialFilter('has_opportunity_package'));
    expect(result.current.values.has_opportunity_package).toBeUndefined();

    act(() => result.current.setVariants('38'));
    act(() => result.current.resetFilters());
    expect(result.current.values).toEqual({});
    expect(result.current.activeFiltersCount).toBe(0);
  });
});
