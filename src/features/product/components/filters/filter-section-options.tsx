import { XStack, YStack } from 'tamagui';
import { Paragraph } from '@/components/ui/app-paragraph';
import type { FilterSection } from '../../utils/filter-sections';
import { searchFilterOptions } from '../../utils/filter-sections';
import type { ListingFilterValues } from '../../utils/listing-filter-values';
import { CategoryFilterTree } from '../category-filter-tree';
import { FilterOptionItem, type FilterOptionLayout } from './filter-option-item';

interface FilterSectionOptionsProps {
  /** Çoklu seçimlerin dizilişi; tek seçimler (fiyat) her yerde tam satırdır. */
  layout: FilterOptionLayout;
  onChange: (changed: ListingFilterValues) => void;
  searchTerm: string;
  section: FilterSection;
}

/** Bir bölümün seçenekleri: kategori ağacı, tek seçim satırları ya da çoklu seçim listesi. */
export function FilterSectionOptions({ layout, onChange, searchTerm, section }: FilterSectionOptionsProps) {
  const options = searchFilterOptions(section.options, searchTerm);

  if (options.length === 0) {
    return (
      <Paragraph color="$color10" fontSize={14} padding={24} textAlign="center">
        Eşleşen sonuç yok
      </Paragraph>
    );
  }

  if (section.kind === 'category') {
    const handleToggle = (id: number) => {
      const option = section.options.find((item) => item.id === String(id));
      if (option) onChange(option.toggled);
    };

    return (
      <YStack paddingHorizontal={16} paddingVertical={12}>
        <CategoryFilterTree
          activeIds={section.options.filter((option) => option.isSelected).map((option) => Number(option.id))}
          categories={section.categories ?? []}
          onToggle={handleToggle}
        />
      </YStack>
    );
  }

  const optionLayout: FilterOptionLayout = section.kind === 'radio' ? 'row' : layout;
  const type = section.kind;
  const items = options.map((option) => (
    <FilterOptionItem
      key={option.id}
      layout={optionLayout}
      onPress={() => onChange(option.toggled)}
      option={option}
      type={type}
    />
  ));

  return optionLayout === 'row' ? (
    <YStack>{items}</YStack>
  ) : (
    <XStack flexWrap="wrap" paddingHorizontal={20} paddingVertical={12} rowGap={4}>
      {items}
    </XStack>
  );
}
