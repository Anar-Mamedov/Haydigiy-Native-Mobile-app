import type { ProductAvailableFilters, QuickFilterGroup } from '@/types/product.types';
import {
  getFilterSections,
  getSelectedFilterChips,
  getShortcutFilterSection,
  searchFilterOptions,
} from './filter-sections';
import { getSpecialProductFilters } from './special-product-filters';

const availableFilters: ProductAvailableFilters = {
  productCategories: [{ id: 100, name: 'KADIN', slug: 'kadin', parentId: null }],
  categoryChildren: [],
  colors: [
    { id: 11, name: 'Kırmızı', hex: '#ff0000' },
    { id: 12, name: 'Desenli', hex: null },
  ],
  variants: [
    { id: 1, name: 'S' },
    { id: 2, name: 'M' },
  ],
  properties: [
    { id: 21, name: 'Pamuk', parentId: 5, parentName: 'Kumaş', productCount: 3 },
    { id: 31, name: 'İşlemeli', parentId: 6, parentName: 'Desen' },
    { id: 22, name: 'Keten', parentId: 5, parentName: 'Kumaş' },
    { id: 99, name: 'Grupsuz', parentId: null, parentName: null },
  ],
  priceRanges: [
    { label: '0 - 100 TL', min: 0, max: 100 },
    { label: '100 TL üzeri', min: 100, max: null },
  ],
  useProductCategoryFilters: true,
  hasCombinationProduct: true,
  hasOpportunityPackage: false,
};

const quickFilterGroups: QuickFilterGroup[] = [{ id: 13, name: 'Model', values: [{ id: 21, name: 'Abiye' }] }];

const findSection = (key: string, values = {}) =>
  getFilterSections(availableFilters, values).find((section) => section.key === key)!;

describe('getFilterSections', () => {
  it('lists the sections in the web order and groups the properties by parent', () => {
    expect(getFilterSections(availableFilters, {}).map((section) => section.title)).toEqual([
      'Kategoriler',
      'Beden',
      'Renk',
      'Fiyat Aralığı',
      'Kumaş',
      'Desen',
    ]);
    expect(findSection('property:5').options.map((option) => option.label)).toEqual(['Pamuk', 'Keten']);
  });

  it('leaves out sections without options', () => {
    expect(getFilterSections({ ...availableFilters, colors: [], productCategories: [] }, {}).map((s) => s.key)).toEqual(
      expect.not.arrayContaining(['colors', 'categories']),
    );
    expect(getFilterSections(undefined, {})).toEqual([]);
  });

  it('falls back to the child categories when no category filter is offered', () => {
    const [section] = getFilterSections(
      { ...availableFilters, productCategories: [], categoryChildren: [{ id: 41, name: 'Mini', slug: 'mini' }] },
      {},
    );

    expect(section.options.map((option) => option.label)).toEqual(['Mini']);
  });

  it('toggles an id inside its own field', () => {
    const [small, medium] = findSection('variants', { variants: '1' }).options;

    expect(small).toEqual(expect.objectContaining({ isSelected: true, toggled: { variants: undefined } }));
    expect(medium).toEqual(expect.objectContaining({ isSelected: false, toggled: { variants: '1,2' } }));
  });

  it('sends the limits together with the price range and drops all of them when unselected', () => {
    const [closed, open] = findSection('price').options;

    expect(closed.toggled).toEqual({ price_range: '1', min_price: '0', max_price: '100' });
    expect(open.toggled).toEqual({ price_range: '2', min_price: '100', max_price: undefined });
    expect(findSection('price', { price_range: '1' }).options[0].toggled).toEqual({
      price_range: undefined,
      min_price: undefined,
      max_price: undefined,
    });
  });

  // Regresyon (HF-78): M bedende ilk aralık listeden düşünce sıra kayıyor ve başka bir aralık seçili görünüyordu.
  it('finds the applied price range by its limits after the list gets shorter', () => {
    const applied = { price_range: '2', min_price: '100', max_price: undefined };
    const [section] = getFilterSections(
      { ...availableFilters, productCategories: [], variants: [], colors: [], priceRanges: [{ label: '100 TL üzeri', min: 100, max: null }] },
      applied,
    );

    expect(section.options.map((option) => [option.label, option.isSelected])).toEqual([['100 TL üzeri', true]]);
    expect(findSection('price', { price_range: '1', min_price: '100' }).options.map((option) => option.isSelected)).toEqual([
      false,
      true,
    ]);
  });

  it('counts and clears only the values of its own property group', () => {
    const section = findSection('property:5', { property_ids: '21,31,22' });

    expect(section.selectedCount).toBe(2);
    expect(section.cleared).toEqual({ property_ids: '31' });
  });

  it('keeps a swatch for colours without a hex value', () => {
    expect(findSection('colors').options.map((option) => option.swatch)).toEqual(['#ff0000', '#f3f4f6']);
  });
});

describe('getShortcutFilterSection', () => {
  it('finds the curated quick filter group', () => {
    const section = getShortcutFilterSection('quick:13', availableFilters, quickFilterGroups, { property_ids: '21,5' });

    expect(section).toEqual(expect.objectContaining({ title: 'Model', selectedCount: 1, cleared: { property_ids: '5' } }));
  });

  it('returns an empty section for the fixed chips while the filters are loading', () => {
    expect(getShortcutFilterSection('variants', undefined, [], {})?.options).toEqual([]);
  });

  it('returns nothing for a group the listing no longer offers', () => {
    expect(getShortcutFilterSection('quick:404', availableFilters, quickFilterGroups, {})).toBeNull();
    expect(getShortcutFilterSection('property:404', availableFilters, quickFilterGroups, {})).toBeNull();
  });
});

describe('searchFilterOptions', () => {
  it('matches with the Turkish case rules', () => {
    const { options } = findSection('property:6');

    expect(searchFilterOptions(options, 'işle')).toHaveLength(1);
    expect(searchFilterOptions(options, ' ')).toHaveLength(1);
    expect(searchFilterOptions(options, 'pamuk')).toHaveLength(0);
  });
});

describe('getSelectedFilterChips', () => {
  it('summarises every selection, with what removing it leaves behind', () => {
    const values = {
      product_categories: '100',
      variants: '1,2',
      price_range: '1',
      property_ids: '21',
      has_combination_product: '1' as const,
    };
    const chips = getSelectedFilterChips(
      getFilterSections(availableFilters, values),
      getSpecialProductFilters(availableFilters, values),
    );

    expect(chips.map((chip) => chip.label)).toEqual(['KADIN', 'S', 'M', '0 - 100 TL', 'Pamuk', 'Kombin Ürünleri']);
    expect(chips[1].removed).toEqual({ variants: '2' });
    expect(chips[5].removed).toEqual({ has_combination_product: undefined });
  });
});
