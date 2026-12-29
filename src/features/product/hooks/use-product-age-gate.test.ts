import { act, renderHook } from '@testing-library/react-native';
import { useAgeVerificationStore } from '../store/use-age-verification-store';
import { useProductAgeGate } from './use-product-age-gate';

const ADULT_PRODUCT = { requiresAgeVerification: true };

describe('useProductAgeGate', () => {
  beforeEach(() => {
    useAgeVerificationStore.setState({ isConfirmed: false });
  });

  it('is open for an adult product until the user confirms', () => {
    const { result } = renderHook(() => useProductAgeGate(ADULT_PRODUCT));
    expect(result.current.isOpen).toBe(true);

    act(() => result.current.confirm());

    expect(result.current.isOpen).toBe(false);
  });

  it('does not ask again on the next adult product', () => {
    const first = renderHook(() => useProductAgeGate(ADULT_PRODUCT));
    act(() => first.result.current.confirm());
    first.unmount();

    expect(renderHook(() => useProductAgeGate(ADULT_PRODUCT)).result.current.isOpen).toBe(false);
  });

  it.each([
    ['a regular product', { requiresAgeVerification: false }],
    ['a product without the field', {}],
    ['a product that has not loaded yet', undefined],
  ])('stays closed for %s', (_case, product) => {
    expect(renderHook(() => useProductAgeGate(product)).result.current.isOpen).toBe(false);
  });
});
