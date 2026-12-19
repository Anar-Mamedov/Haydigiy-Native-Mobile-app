import { act, renderHook } from '@testing-library/react-native';
import type { ListingFilterValues } from '../utils/listing-filter-values';
import { useFilterDraft } from './use-filter-draft';

const renderDraft = (initialProps: ListingFilterValues) =>
  renderHook((active: ListingFilterValues) => useFilterDraft(active), { initialProps });

describe('useFilterDraft', () => {
  it('starts from the applied filters with nothing to apply', () => {
    const { result } = renderDraft({ colors: '1' });

    expect(result.current.values).toEqual({ colors: '1' });
    expect(result.current.hasPendingChanges).toBe(false);
  });

  it('is pending until the selection is back to the applied one', () => {
    const { result } = renderDraft({ colors: '1,2' });

    act(() => result.current.updateDraft({ colors: '2' }));
    expect(result.current.values).toEqual({ colors: '2' });
    expect(result.current.hasPendingChanges).toBe(true);

    act(() => result.current.updateDraft({ colors: '2,1' }));
    expect(result.current.hasPendingChanges).toBe(false);
  });

  it('can clear a field and throw the changes away', () => {
    const { result } = renderDraft({ colors: '1' });

    act(() => result.current.updateDraft({ colors: undefined }));
    expect(result.current.values.colors).toBeUndefined();
    expect(result.current.hasPendingChanges).toBe(true);

    act(() => result.current.discardChanges());
    expect(result.current.values).toEqual({ colors: '1' });
  });

  it('keeps a filter applied from the bar while the panel is open', () => {
    const { rerender, result } = renderDraft({});

    act(() => result.current.updateDraft({ colors: '1' }));
    rerender({ has_combination_product: '1' });

    expect(result.current.values).toEqual({ colors: '1', has_combination_product: '1' });
  });
});
