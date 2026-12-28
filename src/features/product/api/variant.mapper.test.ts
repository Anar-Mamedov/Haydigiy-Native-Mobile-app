import { mapVariant, mapVariants } from './variant.mapper';

describe('mapVariant', () => {
  it('reads quantity/price/pivot id from the pivot and derives stock', () => {
    const result = mapVariant({
      id: 5,
      name: '38',
      name_2: 'M',
      pivot: { id: 99, quantity: '3', price: '349.99' },
    });
    expect(result).toEqual({
      id: '5',
      name: '38',
      name2: 'M',
      quantity: 3,
      price: 349.99,
      hasStock: true,
      pivotId: '99',
    });
  });

  it('reads the product specific size label from the pivot (product detail)', () => {
    const result = mapVariant({ id: 164513, name: '27', pivot: { id: 1234, quantity: '2', label: 'S' } });
    expect(result.label).toBe('S');
  });

  it('reads the size label from the variant itself (search results)', () => {
    expect(mapVariant({ id: 164513, name: '27', label: ' S ' }).label).toBe('S');
  });

  it('treats a missing or blank label as no label', () => {
    expect(mapVariant({ id: 1, name: '27', pivot: { id: 2, label: null } }).label).toBeUndefined();
    expect(mapVariant({ id: 1, name: '27', label: '  ' }).label).toBeUndefined();
  });

  it('reads the discount amount of the size from the variant itself (product detail)', () => {
    const pivot = { id: 99, quantity: '3', price: '69.99' };

    expect(mapVariant({ id: 34, name: '34', discount_amount: 230, pivot }).discountAmount).toBe(230);
    expect(mapVariant({ id: 34, name: '34', discount_amount: 230.49, pivot }).discountAmount).toBe(230.49);
  });

  it('treats a null, zero or missing discount amount as no discount', () => {
    expect(mapVariant({ id: 36, name: '36', discount_amount: null }).discountAmount).toBeUndefined();
    expect(mapVariant({ id: 36, name: '36', discount_amount: 0 }).discountAmount).toBeUndefined();
    expect(mapVariant({ id: 36, name: '36' }).discountAmount).toBeUndefined();
  });

  // Genel beden id'si pivot id yerine geçmez; stok bildirimi başka ürüne yazılırdı.
  it('marks out-of-stock and leaves the pivot id empty when no pivot', () => {
    const result = mapVariant({ id: 7, name: '40', quantity: 0 });
    expect(result.hasStock).toBe(false);
    expect(result.quantity).toBe(0);
    expect(result.pivotId).toBeUndefined();
  });
});

describe('mapVariants', () => {
  it('returns an empty array for undefined input', () => {
    expect(mapVariants(undefined)).toEqual([]);
  });

  it('orders the sizes from smallest to largest, keeping each size with its own data', () => {
    const result = mapVariants([
      { id: 194, name: '44', pivot: { id: 3, quantity: 0 } },
      { id: 271, name: '34', pivot: { id: 1, quantity: 5 } },
      { id: 31, name: '36', pivot: { id: 2, quantity: 2 } },
    ]);

    expect(result.map(({ name, pivotId, quantity }) => ({ name, pivotId, quantity }))).toEqual([
      { name: '34', pivotId: '1', quantity: 5 },
      { name: '36', pivotId: '2', quantity: 2 },
      { name: '44', pivotId: '3', quantity: 0 },
    ]);
  });
});
