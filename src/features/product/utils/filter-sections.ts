import type {
  FilterCategory,
  FilterPriceRange,
  FilterProperty,
  ProductAvailableFilters,
  QuickFilterGroup,
} from '@/types/product.types';
import { toTurkishLowerCase } from '@/utils/turkish-case';
import {
  countIds,
  parseIdList,
  stringifyIdList,
  toggleId,
  type IdListFilterField,
  type ListingFilterValues,
} from './listing-filter-values';
import type { SpecialProductFilter } from './special-product-filters';

/** Filtrele penceresinin satırları ve çubuktaki kısayollar aynı anahtarları kullanır. */
export type FilterSectionKey =
  | 'categories'
  | 'variants'
  | 'colors'
  | 'price'
  | `property:${string}`
  | `quick:${string}`;

export type FilterOption = {
  id: string;
  label: string;
  accessibilityLabel: string;
  isSelected: boolean;
  /** Seçeneğe dokununca taslakta değişecek alanlar. */
  toggled: ListingFilterValues;
  /** Renk örneği; yalnız renk seçeneklerinde dolu. */
  swatch?: string;
  productCount?: number;
};

export type FilterSection = {
  key: FilterSectionKey;
  title: string;
  /** Kısayol listesindeki arama alanının etiketi. */
  searchLabel: string;
  /** `category`: ağaç, `radio`: tek seçim, `checkbox`: çoklu seçim. */
  kind: 'category' | 'radio' | 'checkbox';
  selectedCount: number;
  options: FilterOption[];
  /** Bölümün "Temizle"si: yalnız bu bölümün seçimlerini kaldıran alanlar. */
  cleared: ListingFilterValues;
  /** Yalnız `category` türünde: ağacı kuran üst/alt kategori bilgisi. */
  categories?: FilterCategory[];
};

export type SelectedFilterChip = {
  key: string;
  label: string;
  /** Çipe dokununca taslakta değişecek alanlar. */
  removed: ListingFilterValues;
};

const DEFAULT_SWATCH = '#f3f4f6';

const CLEARED_PRICE: ListingFilterValues = { price_range: undefined, min_price: undefined, max_price: undefined };

type IdOptionSource = { id: number; name: string };

function buildIdOptions<Item extends IdOptionSource>(
  items: Item[],
  field: IdListFilterField,
  values: ListingFilterValues,
  accessibilitySuffix: string,
  getDetails?: (item: Item) => Pick<FilterOption, 'swatch' | 'productCount'>,
): FilterOption[] {
  const selectedIds = parseIdList(values[field]);

  return items.map((item) => ({
    id: String(item.id),
    label: item.name,
    accessibilityLabel: `${item.name} ${accessibilitySuffix}`,
    isSelected: selectedIds.includes(item.id),
    toggled: { [field]: stringifyIdList(toggleId(selectedIds, item.id)) },
    ...getDetails?.(item),
  }));
}

function buildCategorySection(
  availableFilters: ProductAvailableFilters | undefined,
  values: ListingFilterValues,
): FilterSection {
  const filterCategories = availableFilters?.productCategories ?? [];
  const categories = filterCategories.length > 0 ? filterCategories : (availableFilters?.categoryChildren ?? []);

  return {
    key: 'categories',
    title: 'Kategoriler',
    searchLabel: 'Kategori Ara',
    kind: 'category',
    selectedCount: countIds(values.product_categories),
    options: buildIdOptions(categories, 'product_categories', values, 'kategori filtresi'),
    cleared: { product_categories: undefined },
    categories,
  };
}

function buildVariantSection(
  availableFilters: ProductAvailableFilters | undefined,
  values: ListingFilterValues,
): FilterSection {
  return {
    key: 'variants',
    title: 'Beden',
    searchLabel: 'Beden Ara',
    kind: 'checkbox',
    selectedCount: countIds(values.variants),
    options: buildIdOptions(availableFilters?.variants ?? [], 'variants', values, 'beden filtresi'),
    cleared: { variants: undefined },
  };
}

function buildColorSection(
  availableFilters: ProductAvailableFilters | undefined,
  values: ListingFilterValues,
): FilterSection {
  return {
    key: 'colors',
    title: 'Renk',
    searchLabel: 'Renk Ara',
    kind: 'checkbox',
    selectedCount: countIds(values.colors),
    options: buildIdOptions(availableFilters?.colors ?? [], 'colors', values, 'renk filtresi', (color) => ({
      swatch: color.hex || DEFAULT_SWATCH,
    })),
    cleared: { colors: undefined },
  };
}

/**
 * `price_range` yalnızca aralığın listedeki sırasıdır ve liste başka bir filtreyle kısalınca kayar; seçili aralık
 * bu yüzden sınırlarıyla bulunur. Sınır taşımayan eski bağlantılarda sıra kullanılır.
 */
function isSelectedPriceRange(range: FilterPriceRange, id: string, values: ListingFilterValues): boolean {
  if (values.min_price === undefined) return values.price_range === id;

  const selectedMax = values.max_price === undefined ? null : Number(values.max_price);
  return Number(values.min_price) === range.min && selectedMax === range.max;
}

/** Aralık, sırasıyla (`price_range`) birlikte sınırları da taşıyarak gönderilir (web ile aynı). */
function buildPriceOption(range: FilterPriceRange, index: number, values: ListingFilterValues): FilterOption {
  const id = String(index + 1);
  const isSelected = isSelectedPriceRange(range, id, values);

  return {
    id,
    label: range.label,
    accessibilityLabel: `${range.label} fiyat filtresi`,
    isSelected,
    toggled: isSelected
      ? CLEARED_PRICE
      : {
          price_range: id,
          min_price: String(range.min),
          max_price: range.max === null ? undefined : String(range.max),
        },
  };
}

function buildPriceSection(
  availableFilters: ProductAvailableFilters | undefined,
  values: ListingFilterValues,
): FilterSection {
  return {
    key: 'price',
    title: 'Fiyat Aralığı',
    searchLabel: 'Fiyat Ara',
    kind: 'radio',
    selectedCount: values.price_range ? 1 : 0,
    options: (availableFilters?.priceRanges ?? []).map((range, index) => buildPriceOption(range, index, values)),
    cleared: CLEARED_PRICE,
  };
}

/** Özellik grupları aynı `property_ids` alanını paylaşır; her bölüm yalnız kendi değerlerini sayar ve temizler. */
function buildPropertyIdSection<Item extends IdOptionSource & { productCount?: number }>(
  key: FilterSectionKey,
  title: string,
  items: Item[],
  values: ListingFilterValues,
  accessibilitySuffix: string,
): FilterSection {
  const groupIds = new Set(items.map((item) => item.id));
  const selectedIds = parseIdList(values.property_ids);

  return {
    key,
    title,
    searchLabel: `${title} Ara`,
    kind: 'checkbox',
    selectedCount: selectedIds.filter((id) => groupIds.has(id)).length,
    options: buildIdOptions(items, 'property_ids', values, accessibilitySuffix, (item) => ({
      productCount: item.productCount,
    })),
    cleared: { property_ids: stringifyIdList(selectedIds.filter((id) => !groupIds.has(id))) },
  };
}

function buildPropertySections(
  availableFilters: ProductAvailableFilters | undefined,
  values: ListingFilterValues,
): FilterSection[] {
  const groups = new Map<string, { title: string; items: FilterProperty[] }>();

  availableFilters?.properties.forEach((property) => {
    const title = property.parentName?.trim();
    if (!title) return;
    const key = String(property.parentId ?? title);
    const group = groups.get(key) ?? { title, items: [] };
    group.items.push(property);
    groups.set(key, group);
  });

  return Array.from(groups, ([key, group]) =>
    buildPropertyIdSection(`property:${key}`, group.title, group.items, values, 'özellik filtresi'),
  );
}

/** Filtrele penceresinin bölümleri, web sırasıyla; seçeneği olmayan bölüm listelenmez. */
export function getFilterSections(
  availableFilters: ProductAvailableFilters | undefined,
  values: ListingFilterValues,
): FilterSection[] {
  return [
    buildCategorySection(availableFilters, values),
    buildVariantSection(availableFilters, values),
    buildColorSection(availableFilters, values),
    buildPriceSection(availableFilters, values),
    ...buildPropertySections(availableFilters, values),
  ].filter((section) => section.options.length > 0);
}

/**
 * Çubuktaki kısayolun açacağı bölüm. Beden, Renk ve Fiyat çipleri her listede durduğu için
 * seçeneği olmasa da bölüm döner; panel boş durumu kendisi gösterir.
 */
export function getShortcutFilterSection(
  key: FilterSectionKey,
  availableFilters: ProductAvailableFilters | undefined,
  quickFilterGroups: QuickFilterGroup[],
  values: ListingFilterValues,
): FilterSection | null {
  if (key === 'categories') return buildCategorySection(availableFilters, values);
  if (key === 'variants') return buildVariantSection(availableFilters, values);
  if (key === 'colors') return buildColorSection(availableFilters, values);
  if (key === 'price') return buildPriceSection(availableFilters, values);

  const quickGroup = quickFilterGroups.find((group) => `quick:${group.id}` === key);
  if (quickGroup) return buildPropertyIdSection(key, quickGroup.name, quickGroup.values, values, 'hızlı filtresi');

  return buildPropertySections(availableFilters, values).find((section) => section.key === key) ?? null;
}

/** Arama, Türkçe büyük/küçük harf kuralıyla eşleşir ("işlemeli" → "İşlemeli"). */
export function searchFilterOptions(options: FilterOption[], searchTerm: string): FilterOption[] {
  const term = toTurkishLowerCase(searchTerm.trim());
  return term ? options.filter((option) => toTurkishLowerCase(option.label).includes(term)) : options;
}

/** "Seçilen Filtreler" çipleri, bölümlerle aynı sırada; özel ürün filtreleri sonda. */
export function getSelectedFilterChips(
  sections: FilterSection[],
  specialFilters: SpecialProductFilter[],
): SelectedFilterChip[] {
  return [
    ...sections.flatMap((section) =>
      section.options
        .filter((option) => option.isSelected)
        .map((option) => ({ key: `${section.key}-${option.id}`, label: option.label, removed: option.toggled })),
    ),
    ...specialFilters
      .filter((filter) => filter.isActive)
      .map((filter) => ({ key: filter.key, label: filter.label, removed: { [filter.key]: undefined } })),
  ];
}
