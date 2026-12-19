import { fireEvent, screen } from '@testing-library/react-native';
import { QuickFilterDropdown } from './quick-filter-dropdown';
import { renderWithTamagui } from '@/test/render-with-tamagui';
import { ProductAvailableFilters, QuickFilterGroup } from '@/types/product.types';

const quickFilterGroups: QuickFilterGroup[] = [
  {
    id: 13,
    name: 'Model',
    values: [
      { id: 3332, name: 'Abiye' },
      { id: 18, name: 'Günlük Elbise' },
    ],
  },
  {
    id: 153,
    name: 'Yaka Tipi',
    values: [
      { id: 3359, name: 'Straplez' },
      { id: 3360, name: 'Askılı' },
    ],
  },
];

const availableFilters: ProductAvailableFilters = {
  colors: [{ id: 11, name: 'Kırmızı', hex: '#ff0000' }],
  variants: [{ id: 1, name: 'S' }],
  properties: [],
  priceRanges: [{ label: '0 - 100 TL', min: 0, max: 100 }],
  productCategories: [{ id: 100, name: 'KADIN', slug: 'kadin', parentId: null }],
  categoryChildren: [],
  useProductCategoryFilters: true,
  hasCombinationProduct: false,
  hasOpportunityPackage: false,
};

type DropdownProps = Parameters<typeof QuickFilterDropdown>[0];

function renderDropdown(overrides: Partial<DropdownProps> = {}) {
  const onApply = jest.fn();
  const onClose = jest.fn();
  const props: DropdownProps = {
    activeFilters: {},
    availableFilters,
    onApply,
    onClose,
    quickFilterGroups,
    section: 'quick:153',
    topOffset: 53,
    ...overrides,
  };
  const { rerender } = renderWithTamagui(<QuickFilterDropdown {...props} />);
  return {
    onApply,
    onClose,
    update: (next: Partial<DropdownProps>) => rerender(<QuickFilterDropdown {...props} {...next} />),
  };
}

const isChecked = (label: string) => screen.getByLabelText(label).props.accessibilityState.checked;
const isDisabled = (name: string) => Boolean(screen.getByRole('button', { name }).props['aria-disabled']);

describe('QuickFilterDropdown', () => {
  // Regresyon (HMA-87): her dokunuş listeyi yeniden çekiyordu; "Uygula" adlı düğme yalnız kapatıyordu.
  it('keeps the picks as a draft until Onayla applies them together', () => {
    const { onApply, onClose } = renderDropdown({ activeFilters: { colors: '11' } });

    expect(screen.queryByLabelText('Abiye hızlı filtresi')).toBeNull();
    expect(isDisabled('Onayla')).toBe(true);

    fireEvent.press(screen.getByLabelText('Straplez hızlı filtresi'));
    fireEvent.press(screen.getByLabelText('Askılı hızlı filtresi'));
    expect(isChecked('Straplez hızlı filtresi')).toBe(true);
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledTimes(1);
    expect(onApply).toHaveBeenCalledWith({ colors: '11', property_ids: '3359,3360' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps selections from other groups', () => {
    const { onApply } = renderDropdown({ activeFilters: { property_ids: '18' } });

    expect(isChecked('Straplez hızlı filtresi')).toBe(false);
    fireEvent.press(screen.getByLabelText('Straplez hızlı filtresi'));
    fireEvent.press(screen.getByText('Onayla'));

    expect(onApply).toHaveBeenCalledWith({ property_ids: '18,3359' });
  });

  it('clears only the opened group at once and closes', () => {
    const { onApply, onClose } = renderDropdown({ activeFilters: { property_ids: '18,3359,3360' } });

    fireEvent.press(screen.getByText('Temizle'));

    expect(onApply).toHaveBeenCalledWith({ property_ids: '18' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('has nothing to clear while the group has no selection', () => {
    renderDropdown({ activeFilters: { property_ids: '18' } });

    expect(isDisabled('Temizle')).toBe(true);
  });

  it('throws the draft away when it is closed without Onayla', () => {
    const { onApply, onClose, update } = renderDropdown();

    fireEvent.press(screen.getByLabelText('Straplez hızlı filtresi'));
    fireEvent.press(screen.getByLabelText('Filtre listesini kapat'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onApply).not.toHaveBeenCalled();

    update({ section: null });
    update({ section: 'quick:153' });
    expect(isChecked('Straplez hızlı filtresi')).toBe(false);
  });

  it('keeps the draft while moving to another shortcut, but not the search', () => {
    const { onApply, update } = renderDropdown({ section: 'colors' });

    fireEvent.changeText(screen.getByLabelText('Renk Ara'), 'kır');
    fireEvent.press(screen.getByLabelText('Kırmızı renk filtresi'));
    update({ section: 'variants' });
    expect(screen.getByLabelText('Beden Ara').props.value).toBe('');

    fireEvent.press(screen.getByLabelText('S beden filtresi'));
    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledWith({ colors: '11', variants: '1' });
  });

  it('holds the category picks in the draft as well', () => {
    const { onApply } = renderDropdown({ section: 'categories' });

    fireEvent.press(screen.getByLabelText('KADIN kategori filtresi'));
    expect(isChecked('KADIN kategori filtresi')).toBe(true);
    expect(onApply).not.toHaveBeenCalled();

    fireEvent.press(screen.getByText('Onayla'));
    expect(onApply).toHaveBeenCalledWith({ product_categories: '100' });
  });

  it('filters the values through the search field and tells when nothing matches', () => {
    renderDropdown();

    fireEvent.changeText(screen.getByLabelText('Yaka Tipi Ara'), 'ask');
    expect(screen.getByLabelText('Askılı hızlı filtresi')).toBeTruthy();
    expect(screen.queryByLabelText('Straplez hızlı filtresi')).toBeNull();

    fireEvent.changeText(screen.getByLabelText('Yaka Tipi Ara'), 'zzz');
    expect(screen.getByText('Eşleşen sonuç yok')).toBeTruthy();
  });

  it('renders nothing while no shortcut is open', () => {
    renderDropdown({ section: null });

    expect(screen.queryByTestId('quick-filter-panel')).toBeNull();
  });
});
