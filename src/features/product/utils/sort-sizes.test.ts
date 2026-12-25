import { sortSizes } from './sort-sizes';

const sortNames = (names: (string | null | undefined)[]) => sortSizes(names.map((name) => ({ name }))).map((size) => size.name);

describe('sortSizes', () => {
  // Webdeki `tests/size-display-name.test.mjs` ile aynı örnek; `sort` değerleri backend'den.
  it('orders numeric sizes regardless of the backend sort value or parent group', () => {
    const input = [
      { id: 194, parent_id: 191, name: '40', sort: 7 },
      { id: 195, parent_id: 191, name: '42', sort: 9 },
      { id: 270, parent_id: 8, name: '32', sort: 32 },
      { id: 271, parent_id: 8, name: '34', sort: 34 },
      { id: 31, parent_id: 8, name: '36', sort: 36 },
      { id: 30, parent_id: 8, name: '38', sort: 38 },
    ];

    expect(sortSizes(input).map((size) => size.id)).toEqual([270, 271, 31, 30, 194, 195]);
  });

  it('does not mutate the given list', () => {
    const input = [{ name: '40' }, { name: '32' }];

    sortSizes(input);

    expect(input).toEqual([{ name: '40' }, { name: '32' }]);
  });

  it('orders letter sizes and letter ranges from smallest to largest', () => {
    expect(sortNames(['3XL', 'L', '2XL', 'XL', 'M', 'S-M', 'XS', 'L-XL', 'M-L', 'S', 'XXS', '4XL'])).toEqual([
      'XXS',
      'XS',
      'S',
      'S-M',
      'M',
      'M-L',
      'L',
      'L-XL',
      'XL',
      '2XL',
      '3XL',
      '4XL',
    ]);
    expect(sortNames(['8XL', '2XL-3XL', '6XL', 'XL-2XL', 'XS-S', '2XL', '7XL', '5XL', 'XL', 'XS', 'S'])).toEqual([
      'XS',
      'XS-S',
      'S',
      'XL',
      'XL-2XL',
      '2XL',
      '2XL-3XL',
      '5XL',
      '6XL',
      '7XL',
      '8XL',
    ]);
  });

  it('treats different spellings of a letter size as the same size', () => {
    expect(sortNames(['XXXL', 'xxl', 'XLARGE', 'm', '2XS'])).toEqual(['2XS', 'm', 'XLARGE', 'xxl', 'XXXL']);
    // Aynı bedenin iki yazımı kendi arasında geldiği sırada kalır.
    expect(sortNames(['XXL', '2XL', 'L'])).toEqual(['L', 'XXL', '2XL']);
  });

  it('handles slash and dash numeric ranges and puts one-size names last', () => {
    expect(sortNames(['STD', '40 / 42', '36-38', 'Tek Beden', '32/34'])).toEqual([
      '32/34',
      '36-38',
      '40 / 42',
      'STD',
      'Tek Beden',
    ]);
    // Eski liste kuralı "36-38"i 3638 sayıp en sona atıyordu.
    expect(sortNames(['40', '36-38', '36', '38'])).toEqual(['36', '36-38', '38', '40']);
  });

  // "One Size" Türkçe kurallarla büyütülürse "ONE SİZE" olur ve tek beden sayılmaz.
  it('recognizes one-size names written in lower case', () => {
    expect(sortNames(['One Size', '38', 'Standart', 'S'])).toEqual(['S', '38', 'One Size', 'Standart']);
  });

  it('orders age and cup sizes by their numbers', () => {
    expect(sortNames(['11-12 Yaş', '3-4 Yaş', '2-3 Yaş', '2 Yaş', '9-10 Yaş'])).toEqual([
      '2 Yaş',
      '2-3 Yaş',
      '3-4 Yaş',
      '9-10 Yaş',
      '11-12 Yaş',
    ]);
    expect(sortNames(['100', '85-B', '80-D', '80-B', '75-B'])).toEqual(['75-B', '80-B', '80-D', '85-B', '100']);
  });

  it.each([
    [
      ['44', '34', '36', '38', '40', '42'],
      ['34', '36', '38', '40', '42', '44'],
    ],
    [
      ['34', '36', '28', '29', '30', '31', '32', '33'],
      ['28', '29', '30', '31', '32', '33', '34', '36'],
    ],
    [
      ['S', 'M', 'XL', 'L'],
      ['S', 'M', 'L', 'XL'],
    ],
    [
      ['S-M', 'M-L', 'S', 'L-XL', 'M', 'L', 'XL', 'XXL'],
      ['S', 'S-M', 'M', 'M-L', 'L', 'L-XL', 'XL', 'XXL'],
    ],
  ])('fixes the order the live API returned: %j', (received, expected) => {
    expect(sortNames(received)).toEqual(expected);
  });

  it('keeps unknown names in the received order, between numeric and one-size names', () => {
    expect(sortNames(['Standart', 'Küçük', 'Büyük', '38', 'S'])).toEqual(['S', '38', 'Küçük', 'Büyük', 'Standart']);
  });

  it('never throws on missing names', () => {
    expect(sortSizes([])).toEqual([]);
    expect(sortNames([null, 'M', undefined, 'S'])).toEqual(['S', 'M', null, undefined]);
  });
});
